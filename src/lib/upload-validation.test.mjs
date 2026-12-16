import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MAX_UPLOAD_SIZE, validateUploadSelection } from './upload-validation.ts';

const image = (name = 'photo.jpg', size = 1, type = 'image/jpeg') =>
  new File([new Uint8Array(size)], name, { type });

describe('upload selection limits', () => {
  it('accepts the exact size boundary and rejects larger or empty files', () => {
    const boundary = image('boundary.jpg', MAX_UPLOAD_SIZE);
    const result = validateUploadSelection([
      boundary,
      image('large.jpg', MAX_UPLOAD_SIZE + 1),
      image('empty.jpg', 0),
    ], 0, 10);

    assert.deepEqual(result.files, [boundary]);
    assert.equal(result.errors.length, 2);
    assert.match(result.errors[0], /large\.jpg/);
    assert.match(result.errors[1], /empty\.jpg/);
  });

  it('enforces total capacity across drops and permits replacement after removal', () => {
    const first = image('first.jpg');
    const second = image('second.jpg');
    const result = validateUploadSelection([first, second], 9, 10);

    assert.deepEqual(result.files, [first]);
    assert.match(result.errors[0], /up to 10 images/);
    assert.deepEqual(validateUploadSelection([second], 10, 10).files, []);
    assert.deepEqual(validateUploadSelection([second], 9, 10).files, [second]);
    assert.deepEqual(validateUploadSelection([first], 0, 0).files, []);
  });

  it('rejects unsupported, missing, and mismatched declared types', () => {
    const result = validateUploadSelection([
      image('image.svg', 1, 'image/svg+xml'),
      image('image.jpg', 1, 'text/html'),
      image('image.png', 1, 'image/jpeg'),
      image('missing-type.jpg', 1, ''),
    ], 0, 10);

    assert.deepEqual(result.files, []);
    assert.equal(result.errors.length, 4);
  });

  it('accepts all supported formats and uppercase extensions', () => {
    const files = [
      image('image.JPG'),
      image('image.jpeg'),
      image('image.png', 1, 'image/png'),
      image('image.gif', 1, 'image/gif'),
      image('image.webp', 1, 'image/webp'),
    ];

    assert.deepEqual(validateUploadSelection(files, 0, 10), { files, errors: [] });
  });
});
