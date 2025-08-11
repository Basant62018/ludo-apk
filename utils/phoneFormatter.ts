export class PhoneFormatter {
  // Clean phone number - remove all non-digits
  static clean(phone: string): string {
    return phone.replace(/\D/g, '');
  }

  // Validate Indian phone number format
  static validate(phone: string): boolean {
    const cleaned = this.clean(phone);
    return cleaned.length === 10 && /^[6-9]/.test(cleaned);
  }

  // Format phone number for display
  static format(phone: string): string {
    const cleaned = this.clean(phone);
    if (cleaned.length === 10) {
      return `+91 ${cleaned}`;
    }
    return phone;
  }

  // Format phone number for API (10 digits only)
  static formatForApi(phone: string): string {
    return this.clean(phone);
  }

  // Get validation error message
  static getValidationError(phone: string): string | null {
    const cleaned = this.clean(phone);
    
    if (!cleaned) {
      return 'Phone number is required';
    }
    
    if (cleaned.length < 10) {
      return 'Phone number must be 10 digits';
    }
    
    if (cleaned.length > 10) {
      return 'Phone number must be exactly 10 digits';
    }
    
    if (!/^[6-9]/.test(cleaned)) {
      return 'Phone number must start with 6, 7, 8, or 9';
    }
    
    return null;
  }
}