# Burger House Azure CLI commands

The initial VM, VNet, NSG, managed disks and storage account were provisioned in the Azure Portal. Azure Cloud Shell and VM Run Command were used for deployment, verification, snapshot recovery and the HTTPS rollout. The snippets below document the deployed resource names and commands. The VM was deallocated after testing.

## Identify the deployment

Run Azure CLI commands in an authenticated Azure Cloud Shell session with access to the project subscription.

```bash
rg=burger-house-azure-rg
vm=burger-house-vm
vnet=burger-house-vnet
nsg=burger-house-vm-nsg
pip=burger-house-vm-ip
sa=burgerhousecse363be
container=burger-exports
host=burger-house-cse363-be.belgiumcentral.cloudapp.azure.com

az account show --query name -o tsv
az vm show -g "$rg" -n "$vm" --query '{region:location,size:hardwareProfile.vmSize}' -o table
az vm get-instance-view -g "$rg" -n "$vm" --query 'instanceView.statuses[].displayStatus' -o tsv
az network vnet subnet list -g "$rg" --vnet-name "$vnet" \
  --query '[].{Name:name,CIDR:addressPrefix,DefaultOutbound:defaultOutboundAccess}' -o table
az network nsg rule list -g "$rg" --nsg-name "$nsg" \
  --query '[].{Name:name,Port:destinationPortRange,Action:access,Source:sourceAddressPrefix}' -o table
az network public-ip show -g "$rg" -n "$pip" --query dnsSettings.fqdn -o tsv
```

## App transfer and startup

The source archive was uploaded to the private Blob container. Azure Portal generated an HTTPS-only read SAS for that one ZIP. The VM downloaded the ZIP using the temporary SAS and verified the following checksum before starting Compose. The SAS itself is excluded from the package.

```bash
printf '%s  %s\n' \
  '27d665a0d79d2beecbc1d2e6030b4ad141dd20f888becf9515040057b3298dfd' \
  burger-house-app.zip | sha256sum --check
```

The original startup used the tested ZIP's `scripts/azure/start-app.sh` on the VM after the data disk was attached. The later HTTPS configuration added `compose.https.yaml` to the application directory and installed the bundled `Caddyfile` at `/etc/caddy/Caddyfile`. The resulting VM commands are shown below, using VM Run Command for administration.

```bash
az vm run-command invoke -g "$rg" -n "$vm" --command-id RunShellScript \
  --scripts 'cd /opt/burger-house/Burger_House_Azure &&
    docker compose -f compose.yaml -f compose.azure.yaml -f compose.https.yaml ps --all &&
    curl --fail --silent --show-error http://127.0.0.1:8080/api/healthz' \
  --query 'value[0].message' -o tsv
```

The public DNS label and approved NSG rules were applied as follows. This changes cloud resources. Inspect the current rules before recreating them. Ports 22, 5000 and 27017 were kept closed to the Internet.

```bash
az network public-ip update -g "$rg" -n "$pip" \
  --dns-name burger-house-cse363-be --query dnsSettings.fqdn -o tsv

az network nsg rule create -g "$rg" --nsg-name "$nsg" -n allow-demo-http \
  --priority 110 --direction Inbound --access Allow --protocol Tcp \
  --source-address-prefixes Internet --destination-port-ranges 80 -o none
az network nsg rule create -g "$rg" --nsg-name "$nsg" -n allow-demo-https \
  --priority 120 --direction Inbound --access Allow --protocol Tcp \
  --source-address-prefixes Internet --destination-port-ranges 443 -o none

curl --fail --silent --show-error "https://$host/api/healthz"
curl --silent --show-error -o /dev/null -w 'HTTP redirect status %{http_code}\n' "http://$host/"
```

The public API returned `{"status":"ok"}`. HTTP returned `308` and redirected to HTTPS.

## Managed disk and snapshot

The snapshot was taken after MongoDB was stopped cleanly and the synthetic order marker was synced to the data disk. The separate restored disk was attached at LUN 1, mounted read-only using `ro,noload`, and checked for the marker checksum and MongoDB WiredTiger metadata before it was detached.

```bash
disk_id=$(az disk show -g "$rg" -n burger-house-data --query id -o tsv)
# Historical creation commands. These resources already exist.
az snapshot create -g "$rg" -n burger-house-data-snapshot --location belgiumcentral \
  --source "$disk_id" --incremental true --sku Standard_LRS -o table
snapshot_id=$(az snapshot show -g "$rg" -n burger-house-data-snapshot --query id -o tsv)
restore_id=$(az disk create -g "$rg" -n burger-house-data-restore \
  --location belgiumcentral --source "$snapshot_id" --sku StandardSSD_LRS --query id -o tsv)
az vm disk attach -g "$rg" --vm-name "$vm" --disk "$restore_id" --lun 1 --caching None -o none
# After the read-only verification and unmount inside the VM:
az vm disk detach -g "$rg" --vm-name "$vm" --name burger-house-data-restore -o none
```

Read the existing snapshot and restored disk state without changing resources.

```bash
az snapshot show -g "$rg" -n burger-house-data-snapshot \
  --query '{Name:name,State:provisioningState,Incremental:incremental}' -o table
az disk show -g "$rg" -n burger-house-data-restore \
  --query '{Name:name,State:diskState}' -o table
```

## Blob Storage and cost control

Authenticated comparisons for the favicon and the synthetic order JSON used Azure CLI's account-key authorization in the existing Azure account. Anonymous Blob requests were rejected. Azure Monitor displayed the VM's Percentage CPU. Managed boot diagnostics were enabled.

```bash
# Run the asset commands from the extracted source directory.
# The upload is for a fresh blob. It does not overwrite the live copy.
tmp=$(mktemp -d)
az storage blob upload --account-name "$sa" --container-name "$container" \
  --name assets/favicon.svg --file public/favicon.svg --content-type image/svg+xml \
  --auth-mode key --overwrite false --only-show-errors -o none
az storage blob download --account-name "$sa" --container-name "$container" \
  --name assets/favicon.svg --file "$tmp/favicon.svg" --auth-mode key --only-show-errors -o none
cmp public/favicon.svg "$tmp/favicon.svg"
curl --silent --show-error -o /dev/null -w 'Anonymous HTTP %{http_code}\n' \
  "https://$sa.blob.core.windows.net/$container/assets/favicon.svg"
```

If the live demo is requested, start the existing VM and check the HTTPS endpoint. Deallocate the VM after the demo to stop compute charges. Disks, the snapshot, the public IP, and Blob Storage can still incur charges.

```bash
az vm start -g "$rg" -n "$vm"
curl --fail --silent --show-error "https://$host/api/healthz"
az vm deallocate -g "$rg" -n "$vm"
```
