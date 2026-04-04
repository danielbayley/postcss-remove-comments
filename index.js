import metadata from "./package.json" with { type: "json" }

const comment = /\s*\/\*.*?\*\/\s*/mg
const positions = ["between", "afterName"]

export const remove = node => positions.forEach(position =>
  node.raws[position] &&= node.raws[position].replace(comment, " "))

export const removeComments = () => ({
  postcssPlugin: metadata.name,
  Comment: node => node.remove(),
  Rule: remove,
  Declaration: remove,
  AtRule: remove,
})

removeComments.postcss = true
export default removeComments
