import { isValidCpf, normalizeCpf } from './cpf.validator';

describe('CPF validator', () => {
  describe('normalizeCpf', () => {
    it('removes the CPF mask', () => {
      expect(normalizeCpf('529.982.247-25')).toBe('52998224725');
    });
  });

  describe('isValidCpf', () => {
    it.each(['52998224725', '529.982.247-25', '16899535009'])(
      'accepts a valid CPF: %s',
      (cpf) => {
        expect(isValidCpf(cpf)).toBe(true);
      },
    );

    it.each([
      '12345678901',
      '11111111111',
      '00000000000',
      '52998224724',
      '5299822472',
      '',
    ])('rejects an invalid CPF: %s', (cpf) => {
      expect(isValidCpf(cpf)).toBe(false);
    });
  });
});
