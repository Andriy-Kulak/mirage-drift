export const compact = matchMedia('(pointer: coarse)').matches || navigator.deviceMemory <= 4
export const pixelLimit = compact ? 790000 : 2600000
