/**
 * @Author : Caven Chen
 */

/**
 * Checks whether a number lies in a closed interval.
 * @param value Value to apply.
 * @param min Lower bound.
 * @param max Upper bound.
 * @returns Whether the condition is satisfied.
 */
export default function isBetween(
  value: number | string,
  min: number,
  max: number
) {
  value = parseFloat(String(value)) || 0.0
  return value >= min && value <= max
}
