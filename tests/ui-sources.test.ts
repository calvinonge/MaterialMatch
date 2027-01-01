import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import ts from 'typescript'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import * as Icons from '../components/ui/icons'
import { Button, Input, Label, Select, Textarea } from '../components/ui/controls'

const audit = readFileSync('docs/ui-sources.md', 'utf8')

test('All icon exports have source records and render without React warnings', () => {
  const errors: unknown[][] = []
  const report = console.error
  try {
    console.error = (...args) => {
      errors.push(args)
    }
    for (const [name, Icon] of Object.entries(Icons)) {
      assert.match(audit, new RegExp('\\b' + name + '\\b'))
      const html = render(h(Icon, { size: 18, strokeWidth: 1.5, 'aria-hidden': true }))
      assert.match(html, /<svg /)
      assert.match(html, /width="18"/)
    }
  } finally {
    console.error = report
  }
  assert.deepEqual(errors, [])
})

test('Sourced controls retain labels, form semantics and disabled states', () => {
  assert.match(render(h(Label, { htmlFor: 'code' }, 'Verification code')), /for="code"/)
  assert.match(render(h(Input, { id: 'code', autoComplete: 'one-time-code' })), /one-time-code/)
  assert.match(render(h(Input, { type: 'file', multiple: true })), /multiple=""/)
  assert.match(render(h(Textarea, { required: true })), /required=""/)
  assert.match(
    render(h(Select, { children: h('option', { value: 'a' }, 'A'), defaultValue: 'a' })),
    /selected=""/
  )
  assert.match(render(h(Button, null, 'Open')), /type="button"/)
  const busy = render(h(Button, { type: 'submit', loading: true }, 'Request pickup'))
  assert.match(busy, /disabled=""/)
  assert.match(busy, /aria-busy="true"/)
  assert.match(busy, /Request pickup/)
})

test('Feature JSX uses controls and icons from the audited component directory', () => {
  const violations: string[] = []
  const controls =
    /^(a|button|input|legend|label|form|textarea|select|img|svg|dialog|table|nav|h[1-6]|p|main|header|progress|details|summary|meter)$/
  const widgets = /^(button|textbox|slider|switch|dialog|checkbox|radio|menuitem|combobox|tab)$/
  for (const dir of ['app', 'components', 'src/sections']) {
    for (const filename of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
      if (!/\.[jt]sx$/.test(filename) || filename.startsWith('ui/')) continue
      const path = dir + '/' + filename
      const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true)
      function inspect(node: ts.Node) {
        if (
          ts.isImportDeclaration(node) &&
          /lucide-react|radix-ui|@base-ui|@heroicons|react-icons/.test(node.moduleSpecifier.getText(source))
        ) {
          violations.push(path + ' imports interactive or icon dependencies directly')
        }
        if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
          const tag = node.tagName.getText(source)
          if (controls.test(tag)) violations.push(path + ' contains <' + tag + '>')
          if (/^[a-z]/.test(tag))
            for (const attr of node.attributes.properties) {
              if (!ts.isJsxAttribute(attr)) continue
              const prop = attr.name.getText(source)
              if (
                prop === 'onClick' ||
                (prop === 'role' &&
                  attr.initializer &&
                  ts.isStringLiteral(attr.initializer) &&
                  widgets.test(attr.initializer.text))
              ) {
                violations.push(path + ' uses a layout element for interaction')
              }
            }
        }
        ts.forEachChild(node, inspect)
      }
      inspect(source)
    }
  }
  assert.deepEqual(violations, [])
})

test('Every shared component file has a local record linked to an individual 21st.dev source', () => {
  for (const file of readdirSync('components/ui').filter((name) => name.endsWith('.tsx'))) {
    const entries = audit.split('\n').filter((line) => line.includes('(../components/ui/' + file + ')'))
    assert.ok(
      entries.some((line) => line.includes('https://21st.dev/')),
      file
    )
  }
})
