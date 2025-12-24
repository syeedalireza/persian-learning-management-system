import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function IsNationalCode(validationOptions?: ValidationOptions) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            name: 'isNationalCode',
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            validator: {
                validate(value: any, args: ValidationArguments) {
                    if (!value || typeof value !== 'string') return false;
                    
                    const code = value;
                    if (code.length !== 10 || !/^\d+$/.test(code)) return false;

                    const check = parseInt(code[9]);
                    let sum = 0;
                    for (let i = 0; i < 9; i++) {
                        sum += parseInt(code[i]) * (10 - i);
                    }
                    const remainder = sum % 11;
                    
                    if (remainder < 2) {
                        return check === remainder;
                    } else {
                        return check === 11 - remainder;
                    }
                },
                defaultMessage(args: ValidationArguments) {
                    return 'کد ملی نامعتبر است';
                }
            },
        });
    };
}

