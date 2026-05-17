export function generateId(): string {
  return Math.random().toString(36).substr(2, 9).toUpperCase();
}

/**
 * Increments a string ID by looking for the numeric part and increasing it.
 * e.g., "ATK2600" -> "ATK2601", "Ref26001" -> "Ref26002"
 */
export function incrementId(id: string): string {
    const match = id.match(/^(.*?)(\d+)$/);
    if (!match) {
        // If no trailing numbers, just add a 1
        return id + "1";
    }
    
    const prefix = match[1];
    const numericStr = match[2];
    const numericValue = parseInt(numericStr, 10);
    const incrementedValue = numericValue + 1;
    
    // Pad with leading zeros to maintain length if necessary
    const newNumericStr = String(incrementedValue).padStart(numericStr.length, '0');
    
    return prefix + newNumericStr;
}
