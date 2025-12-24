"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IsNationalCode = IsNationalCode;
const class_validator_1 = require("class-validator");
function IsNationalCode(validationOptions) {
    return function (object, propertyName) {
        (0, class_validator_1.registerDecorator)({
            name: 'isNationalCode',
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            validator: {
                validate(value, args) {
                    if (!value || typeof value !== 'string')
                        return false;
                    const code = value;
                    if (code.length !== 10 || !/^\d+$/.test(code))
                        return false;
                    const check = parseInt(code[9]);
                    let sum = 0;
                    for (let i = 0; i < 9; i++) {
                        sum += parseInt(code[i]) * (10 - i);
                    }
                    const remainder = sum % 11;
                    if (remainder < 2) {
                        return check === remainder;
                    }
                    else {
                        return check === 11 - remainder;
                    }
                },
                defaultMessage(args) {
                    return 'کد ملی نامعتبر است';
                }
            },
        });
    };
}
//# sourceMappingURL=is-national-code.validator.js.map