import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import {
  BUILTIN_SLATE_ELEMENT_TYPES,
  BUILTIN_SLATE_TEXT_MARKS,
  EDITOR_V3_ELEMENT_TYPES,
  KNOWN_SLATE_ELEMENT_TYPES,
  TEXT_PARSE_ELEMENT_TYPES,
  isSlateText,
  type SlateValue,
} from '../src/node.ts'

/** Keep the public type inventory aligned with the actual full conversion result. */
test('the public inventory lists every type and text mark in the full JSON fixture', () => {
  const value = JSON.parse(
    readFileSync(new URL('./fixtures/editor-v3-full.json', import.meta.url), 'utf8'),
  ) as SlateValue
  const elementTypes = new Set<string>()
  const textMarks = new Set<string>()

  function visit(node: SlateValue[number]): void {
    if (isSlateText(node)) {
      for (const key of Object.keys(node)) if (key !== 'text') textMarks.add(key)
      return
    }

    assert.equal(typeof node.type, 'string')
    elementTypes.add(node.type)
    node.children.forEach(visit)
  }

  value.forEach(visit)

  assert.equal(BUILTIN_SLATE_ELEMENT_TYPES.length, 19)
  assert.equal(EDITOR_V3_ELEMENT_TYPES.length, 20)
  assert.equal(TEXT_PARSE_ELEMENT_TYPES.length, 16)
  assert.equal(KNOWN_SLATE_ELEMENT_TYPES.length, 39)
  assert.equal(new Set(KNOWN_SLATE_ELEMENT_TYPES).size, 39)
  assert.deepEqual([...elementTypes].sort(), [...KNOWN_SLATE_ELEMENT_TYPES].sort())
  assert.deepEqual([...textMarks].sort(), [...BUILTIN_SLATE_TEXT_MARKS].sort())
})
