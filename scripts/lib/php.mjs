/** Blanks comments but keeps strings and line breaks, so line numbers stay true. */
export function withoutComments(src) {
  let out = ''
  let i = 0

  while (i < src.length) {
    const char = src[i]
    const next = src[i + 1]

    if ("'" === char || '"' === char) {
      let j = i + 1

      while (j < src.length && src[j] !== char) {
        j += '\\' === src[j] ? 2 : 1
      }

      out += src.slice(i, j + 1)
      i = j + 1
    } else if ('/' === char && '*' === next) {
      const close = src.indexOf('*/', i + 2)
      const stop = -1 === close ? src.length : close + 2

      out += src.slice(i, stop).replace(/[^\n]/g, ' ')
      i = stop
    } else if (('/' === char && '/' === next) || ('#' === char && '[' !== next)) {
      let stop = src.indexOf('\n', i)

      stop = -1 === stop ? src.length : stop
      out += ' '.repeat(stop - i)
      i = stop
    } else {
      out += char
      i += 1
    }
  }

  return out
}
