export const randomChar = (char: string, range: number) => {
  let chars = ""
  for (let i = 0; i < range; i++) {
    chars += char[Math.floor(Math.random() * char.length)]
  }
  return chars
}

export const generateDeviceId = () => {
  // Generate 19-digit number
  const prefix = "7" // Common prefix for device_id
  const random = randomChar("0123456789", 18)
  return `${prefix}${random}`
}
