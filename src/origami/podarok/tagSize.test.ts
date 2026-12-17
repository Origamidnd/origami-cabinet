import { describe, expect, it } from 'vitest';
import { tagSizeClass } from './Gift';

describe('размер слова на ярлыке', () => {
  it('число не меняет размер', () => {
    expect(tagSizeClass('40')).toBe('');
  });
  it('короткое слово крупно', () => {
    expect(tagSizeClass('Стандарт')).toBe('pk-tag-word pk-tag-long');
    expect(tagSizeClass('Plus')).toBe('pk-tag-word');
  });
  it('длинное название мельче целиком, а не с разрывом слова', () => {
    expect(tagSizeClass('OrigamiVPN Plus')).toBe('pk-tag-word pk-tag-long');
    expect(tagSizeClass('Безлимитный-семейный')).toBe('pk-tag-word pk-tag-xlong');
  });
});
