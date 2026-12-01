import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  estimateBookDimensions,
  estimateBookDimensionsForCategory,
  getBookSizeCategory,
} from './bookDimensions.ts'

test('estimates expected spine widths for common page counts', () => {
  assert.equal(estimateBookDimensions(50, '50-page-book').width, 35)
  assert.equal(estimateBookDimensions(150, '150-page-book').width, 45)
  assert.equal(estimateBookDimensions(300, '300-page-book').width, 55)
  assert.equal(estimateBookDimensions(600, '600-page-book').width, 69)
  assert.equal(estimateBookDimensions(1200, '1200-page-book').width, 76)
})

test('keeps the same dimensions for the same page count and seed', () => {
  assert.deepEqual(
    estimateBookDimensions(300, 'stable-book-id'),
    estimateBookDimensions(300, 'stable-book-id'),
  )
})

test('varies spine height for different book seeds in the same page band', () => {
  assert.notEqual(
    estimateBookDimensions(300, 'book-a').height,
    estimateBookDimensions(300, 'book-b').height,
  )
})

test('uses the default page count for invalid page values', () => {
  assert.deepEqual(
    estimateBookDimensions(Number.NaN, 'invalid-pages'),
    estimateBookDimensions(300, 'invalid-pages'),
  )
  assert.deepEqual(
    estimateBookDimensions(0, 'invalid-pages'),
    estimateBookDimensions(300, 'invalid-pages'),
  )
})

test('clamps pages to the supported estimation range', () => {
  assert.deepEqual(
    estimateBookDimensions(1, 'clamp-low'),
    estimateBookDimensions(20, 'clamp-low'),
  )
  assert.deepEqual(
    estimateBookDimensions(5000, 'clamp-high'),
    estimateBookDimensions(2000, 'clamp-high'),
  )
})

test('keeps the estimated height inside the page-count band', () => {
  const cases = [
    { pages: 50, min: 165, max: 185 },
    { pages: 150, min: 180, max: 205 },
    { pages: 300, min: 180, max: 205 },
    { pages: 600, min: 195, max: 220 },
    { pages: 1200, min: 210, max: 235 },
  ]

  for (const { pages, min, max } of cases) {
    const height = estimateBookDimensions(pages, `height-${pages}`).height
    assert.ok(Number.isInteger(height))
    assert.ok(height >= min && height <= max)
  }
})

test('assigns size categories at page-count thresholds', () => {
  assert.equal(getBookSizeCategory(100), 'small')
  assert.equal(getBookSizeCategory(150), 'medium')
  assert.equal(getBookSizeCategory(400), 'large')
  assert.equal(getBookSizeCategory(700), 'extra-large')
})

test('manual size presets produce proportionally different dimensions', () => {
  const sizes = [
    estimateBookDimensionsForCategory('small', 'preset-book'),
    estimateBookDimensionsForCategory('medium', 'preset-book'),
    estimateBookDimensionsForCategory('large', 'preset-book'),
    estimateBookDimensionsForCategory('extra-large', 'preset-book'),
  ]

  assert.ok(sizes[0].width < sizes[1].width)
  assert.ok(sizes[1].width < sizes[2].width)
  assert.ok(sizes[2].width < sizes[3].width)
  assert.ok(sizes[0].height < sizes[3].height)
})
