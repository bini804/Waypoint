'use strict';
const $ = id => document.getElementById(id);
const escapeText = value => String(value).replace(/&/g, '&amp;')
  .replace(/</g, '&lt;').replace(/>/g, '&gt;');

function stats(entries) {
  return '<div class="stats">' + entries.map(([name, value]) =>
    '<div><small>' + name + '</small><strong>' + escapeText(value) + '</strong></div>'
  ).join('') + '</div>';
}

function attempt(action) {
  $('error').textContent = '';
  try {
    action();
  } catch (error) {
    $('error').textContent = error.message;
  }
}

function download(data) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}));
  link.download = document.title + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
