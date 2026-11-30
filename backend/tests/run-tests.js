const assert = require('node:assert/strict');
const validation = require('../utils/validation');

const getFutureDate = (daysFromToday = 7) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split('T')[0];
};

const tests = [
  {
    name: 'signup validation accepts valid input',
    run: () => {
      const error = validation.validateSignupInput({
        name: 'Adel Sobhy',
        email: 'adel@example.com',
        password: 'Strong123'
      });
      assert.equal(error, null);
    }
  },
  {
    name: 'signup validation rejects weak passwords',
    run: () => {
      const error = validation.validateSignupInput({
        name: 'Adel Sobhy',
        email: 'adel@example.com',
        password: 'weak'
      });
      assert.equal(
        error,
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
      );
    }
  },
  {
    name: 'profile update validation rejects invalid email',
    run: () => {
      const error = validation.validateProfileUpdateInput({
        name: 'Adel Sobhy',
        email: 'bad-email',
        newPassword: ''
      });
      assert.equal(error, 'Please enter a valid email address.');
    }
  },
  {
    name: 'reservation validation accepts valid reservation input',
    run: () => {
      const error = validation.validateReservationInput({
        name: 'Adel Sobhy',
        email: 'adel@example.com',
        date: getFutureDate(),
        time: '18:30',
        guests: 4
      });
      assert.equal(error, null);
    }
  },
  {
    name: 'reservation validation rejects guests outside range',
    run: () => {
      const error = validation.validateReservationInput({
        name: 'Adel Sobhy',
        email: 'adel@example.com',
        date: getFutureDate(),
        time: '18:30',
        guests: 0
      });
      assert.equal(error, 'Guests must be a whole number between 1 and 20.');
    }
  },
  {
    name: 'reservation validation rejects past dates',
    run: () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const formattedYesterday = yesterday.toISOString().split('T')[0];

      const error = validation.validateReservationInput({
        name: 'Adel Sobhy',
        email: 'adel@example.com',
        date: formattedYesterday,
        time: '18:30',
        guests: 4
      });
      assert.equal(error, 'Reservation date cannot be before today.');
    }
  },
  {
    name: 'reservation validation rejects past times for today',
    run: () => {
      const RealDate = Date;
      const mockedNow = new RealDate('2026-04-14T15:30:00');

      global.Date = class extends RealDate {
        constructor(...args) {
          if (args.length === 0) {
            return new RealDate(mockedNow);
          }

          return new RealDate(...args);
        }

        static now() {
          return mockedNow.getTime();
        }

        static parse(value) {
          return RealDate.parse(value);
        }

        static UTC(...args) {
          return RealDate.UTC(...args);
        }
      };

      try {
        const error = validation.validateReservationInput({
          name: 'Adel Sobhy',
          email: 'adel@example.com',
          date: '2026-04-14',
          time: '15:00',
          guests: 4
        });
        assert.equal(error, 'Reservation time cannot be before the current time for today.');
      } finally {
        global.Date = RealDate;
      }
    }
  },
  {
    name: 'feedback validation accepts flexible messages',
    run: () => {
      const error = validation.validateFeedbackInput({
        name: 'Adel Sobhy',
        email: 'adel@example.com',
        message: 'Too short',
        rating: 5
      });
      assert.equal(error, null);
    }
  },
  {
    name: 'order total calculation matches item sum',
    run: () => {
      const total = validation.calculateOrderTotal([
        { name: 'Classic Burger', quantity: 2, price: 8.99 },
        { name: 'Veggie Burger', quantity: 1, price: 7.99 }
      ]);
      assert.equal(total, 25.97);
    }
  },
  {
    name: 'order validation accepts valid payload',
    run: () => {
      const items = [
        { name: 'Classic Burger', quantity: 2, price: 8.99 },
        { name: 'Veggie Burger', quantity: 1, price: 7.99 }
      ];
      const error = validation.validateOrderInput({
        items,
        total: validation.calculateOrderTotal(items),
        notes: 'No onions please'
      });
      assert.equal(error, null);
    }
  },
  {
    name: 'order validation rejects mismatched total',
    run: () => {
      const items = [{ name: 'Classic Burger', quantity: 1, price: 8.99 }];
      const error = validation.validateOrderInput({
        items,
        total: 99.99,
        notes: ''
      });
      assert.equal(error, 'Order total does not match the selected items.');
    }
  },
  {
    name: 'order validation rejects empty item arrays',
    run: () => {
      const error = validation.validateOrderInput({
        items: [],
        total: 0,
        notes: ''
      });
      assert.equal(error, 'Order must include at least one item.');
    }
  }
];

let passed = 0;

for (const testCase of tests) {
  try {
    testCase.run();
    passed += 1;
    console.log(`PASS ${testCase.name}`);
  } catch (error) {
    console.error(`FAIL ${testCase.name}`);
    console.error(error.message);
    process.exitCode = 1;
  }
}

console.log(`\n${passed}/${tests.length} tests passed`);

if (passed !== tests.length) {
  process.exitCode = 1;
}
