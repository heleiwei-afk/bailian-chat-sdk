import { describe, it, expect } from 'vitest';
import { getI18n } from '../src/i18n';
import { Language } from '../src/types';

describe('i18n', () => {
  it('should return Chinese strings', () => {
    const i18n = getI18n(Language.ZH);
    expect(i18n.send).toBe('发送');
    expect(i18n.inputPlaceholder).toBe('请输入消息...');
  });

  it('should return English strings', () => {
    const i18n = getI18n(Language.EN);
    expect(i18n.send).toBe('Send');
    expect(i18n.inputPlaceholder).toBe('Type a message...');
  });

  it('should have all required keys', () => {
    const i18n = getI18n(Language.ZH);
    expect(i18n).toHaveProperty('send');
    expect(i18n).toHaveProperty('stop');
    expect(i18n).toHaveProperty('copy');
    expect(i18n).toHaveProperty('retry');
    expect(i18n).toHaveProperty('thinking');
  });
});
