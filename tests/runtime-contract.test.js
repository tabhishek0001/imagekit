'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = fs.readFileSync('assets/js/app.js', 'utf8');

const updateControls = source.match(/const updateControls = \(\) => \{([\s\S]*?)\n  \};/);
assert.ok(updateControls, 'updateControls must exist');
assert.match(updateControls[1], /\.remove-image[\s\S]*?\.disabled = state\.busy/, 'image removal must be disabled during batch processing');
assert.match(updateControls[1], /#file-input[\s\S]*?#reset-settings/, 'file and image settings controls must be locked during batch processing');

const processImages = source.match(/const processImages = async \(\) => \{([\s\S]*?)\n  \};/);
assert.ok(processImages, 'processImages must exist');
assert.match(processImages[1], /state\.busy = true;[\s\S]*?updateControls\(\)/, 'controls must be locked before processing starts');
assert.match(processImages[1], /finally \{ state\.busy = false; updateControls\(\); \}/, 'controls must be restored after processing');

const processOne = source.match(/const processOne = async \(entry, opts\) => \{([\s\S]*?)\n  \};/);
assert.ok(processOne, 'processOne must exist');
assert.match(processOne[1], /finally \{[\s\S]*?if \(output\) output\.width = output\.height = 1;[\s\S]*?if \(oriented\) oriented\.width = oriented\.height = 1;[\s\S]*?bitmap\.close\(\)/, 'temporary canvases and decoded bitmap must be released even when processing fails');

console.log('ImageKit runtime contract checks passed.');
