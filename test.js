matches(
      /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,5}[-\s\.]?[0-9]{1,6}$/,
      'Please enter a valid phone number'
    )

.matches(
      /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Please enter a valid email address'
    )
    .test('no-consecutive-dots', 'Email cannot have consecutive dots', (value) => {
      if (!value) return true;
      return !value.includes('..');
    })
    .test('valid-domain', 'Email domain is invalid', (value) => {
      if (!value) return true;
      const domain = value.split('@')[1];
      // Domain must have at least one dot and valid TLD
      return domain && domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.');
    })
