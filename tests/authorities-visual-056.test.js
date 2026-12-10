import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/autoridades-integration.js',import.meta.url),'utf8');
test('seleção de e-mails deduplica e rejeita separadores inválidos',()=>{const f=new Function(s.slice(s.indexOf('const emailKey'),s.indexOf('function initials'))+';return selectedEmails')();assert.deepEqual(f([{email:'A@EXAMPLE.ORG'},{email:'a@example.org'},{email:'bad;@example.org'}],new Set(['a@example.org','bad;@example.org'])),['a@example.org']);});
