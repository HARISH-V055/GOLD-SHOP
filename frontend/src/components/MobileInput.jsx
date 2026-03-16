import { useState } from 'react'

/**
 * Mobile-optimized input component with proper input types and validation
 */
const MobileInput = ({
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  autoComplete,
  inputMode,
  pattern,
  maxLength,
  placeholder,
  validation,
  errorMessage,
  helperText,
  formatValue,
  className = '',
  ...props
}) => {
  const [error, setError] = useState('')
  const [focused, setFocused] = useState(false)

  const handleChange = (e) => {
    let newValue = e.target.value
    
    // Apply formatting if provided
    if (formatValue) {
      newValue = formatValue(newValue)
    }
    
    // Update parent component
    const syntheticEvent = {
      ...e,
      target: {
        ...e.target,
        value: newValue
      }
    }
    onChange(syntheticEvent)
    
    // Clear error on change
    if (error) {
      setError('')
    }
  }

  const handleBlur = (e) => {
    setFocused(false)
    if (validation && value) {
      if (!validation(e.target.value)) {
        setError(errorMessage || 'Invalid input')
      } else {
        setError('')
      }
    }
  }

  return (
    <div className={className}>
      <label className="block text-sm font-medium mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        pattern={pattern}
        maxLength={maxLength}
        placeholder={placeholder}
        className={`input-field ${
          error ? 'border-red-500 focus:ring-red-500' : ''
        } ${focused ? 'ring-2 ring-gold-500' : ''}`}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-xs text-gray-500 mt-1">{helperText}</p>
      )}
    </div>
  )
}

export default MobileInput

