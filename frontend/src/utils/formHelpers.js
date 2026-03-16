/**
 * Format phone number as user types (Indian format - 10 digits)
 * @param {string} value - Input value
 * @returns {string} Formatted phone number
 */
export const formatPhoneNumber = (value) => {
  const phoneNumber = value.replace(/\D/g, '')
  if (phoneNumber.length <= 10) {
    return phoneNumber
  }
  return phoneNumber.slice(0, 10)
}

/**
 * Format PIN code (6 digits)
 * @param {string} value - Input value
 * @returns {string} Formatted PIN code
 */
export const formatPinCode = (value) => {
  const pin = value.replace(/\D/g, '')
  if (pin.length <= 6) {
    return pin
  }
  return pin.slice(0, 6)
}

/**
 * Validate Indian phone number
 * @param {string} phone - Phone number to validate
 * @returns {boolean} True if valid
 */
export const validateIndianPhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/
  return phoneRegex.test(phone.replace(/\D/g, ''))
}

/**
 * Validate Indian PIN code
 * @param {string} pin - PIN code to validate
 * @returns {boolean} True if valid
 */
export const validateIndianPin = (pin) => {
  const pinRegex = /^[1-9][0-9]{5}$/
  return pinRegex.test(pin.replace(/\D/g, ''))
}

/**
 * Format phone number with spaces for display
 * @param {string} phone - Phone number
 * @returns {string} Formatted phone number (e.g., "98765 43210")
 */
export const formatPhoneDisplay = (phone) => {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 5)} ${cleaned.slice(5)}`
  }
  return cleaned
}

