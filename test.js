import assert from "node:assert/strict"
import { describe, it } from "node:test"
import postcss from "postcss"
import plugin, { removeComments } from "postcss-remove-comments"

async function test(css, from) {
  from ??= import.meta.filename
  const post = await postcss([plugin]).process(css, {from})
  return post.css.trim()
}

const comment = "/* comment */"
const prop  = "content"
const value = "url(import.css)"
const at    = "@import"
const rule  = `* { ${prop}: ${value} }`

describe("`removeComments`", async () => {
  it("is the `default` `export`", assert.equal(plugin, removeComments))

  it(`removes \`${comment}\`s`, async () => {
    const css =`
      ${rule}
      ${comment}
      * {
        ${prop}: ${value};
        ${comment}
        ${prop}: ${value}
      }`
    const post = await test(css)
    post.split("\n").every(line => assert.equal(line.trim(), rule))
  })

  it(`removes \`${comment}\`s between property and value`,
    assert.equal(await test(`* { ${prop}: ${comment} ${value} }`), rule))

  it(`removes \`${comment}\`s between selector and declarations`,
    assert.equal(await test(`* ${comment} { ${prop}: ${value} }`), rule))

  it(`removes \`${comment}\`s before rule`,
    assert.equal(await test(`${comment} ${rule}`), rule))

  it(`removes \`${comment}\`s after rule`,
    assert.equal(await test(`${rule} ${comment}`), rule))

  it(`removes \`${comment}\`s before declaration`,
    assert.equal(await test(`* { ${comment} ${prop}: ${value} }`), rule))

  it(`removes \`${comment}\`s after declaration`,
    assert.equal(await test(`* { ${prop}: ${value} ${comment} }`), rule))

  it(`removes \`${comment}\`s around \`@\`rules`,
    assert.equal(await test(`${at} ${comment} ${value}`), `${at} ${value}`))
})
