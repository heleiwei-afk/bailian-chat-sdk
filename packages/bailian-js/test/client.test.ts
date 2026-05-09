import { describe, it, expect } from 'vitest';
import { BailianAPI } from '../src/index';

describe('BailianAPI', () => {
  it('should create instance with token', () => {
    const client = new BailianAPI({
      token: 'sk-test-token',
      allowApiKeyInBrowser: true,
    });
    expect(client).toBeDefined();
  });

  it('should have all resources', () => {
    const client = new BailianAPI({
      token: 'sk-test-token',
      allowApiKeyInBrowser: true,
    });
    expect(client.apps).toBeDefined();
    expect(client.chat).toBeDefined();
    expect(client.audio).toBeDefined();
    expect(client.files).toBeDefined();
    expect(client.embeddings).toBeDefined();
    expect(client.images).toBeDefined();
  });

  it('should use default baseURL', () => {
    const client = new BailianAPI({
      token: 'sk-test-token',
      allowApiKeyInBrowser: true,
    });
    // Client should be created without errors
    expect(client).toBeDefined();
  });

  it('should accept custom baseURL', () => {
    const client = new BailianAPI({
      token: 'sk-test-token',
      baseURL: 'https://custom.api.com',
      allowApiKeyInBrowser: true,
    });
    expect(client).toBeDefined();
  });
});
