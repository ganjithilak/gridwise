import { usePrefs } from '../prefs';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const read = (saved: unknown) => usePrefs.persist.getOptions().merge!(saved, usePrefs.getInitialState());

describe('the saved choice of world', () => {
  it('asks someone who was learning before there were worlds', () => {
    expect(read({ theme: 'refined', world: 'farm', motion: 'full' }).worldAsked).toBe(false);
    expect(read(undefined).worldAsked).toBe(false);
  });

  it('does not ask again once answered, or when another world is already chosen', () => {
    expect(read({ world: 'farm', worldAsked: true }).worldAsked).toBe(true);
    expect(read({ world: 'build' }).worldAsked).toBe(true);
  });

  it('remembers the answer', () => {
    usePrefs.getState().markWorldAsked();
    expect(usePrefs.persist.getOptions().partialize!(usePrefs.getState())).toMatchObject({ worldAsked: true });
  });
});
