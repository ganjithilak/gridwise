import { PAGES, supportMailto, WEB_URL } from '@/support';

describe('public pages', () => {
  it('lives on the web version, at the routes the app serves', () => {
    expect(PAGES).toEqual({
      privacy: `${WEB_URL}/privacy`,
      support: `${WEB_URL}/support`,
      deleteAccount: `${WEB_URL}/delete-account`,
      account: `${WEB_URL}/account`,
    });
  });

  it('fills the subject of a support email', () => {
    expect(supportMailto('Delete my Gridwise account')).toMatch(/\?subject=Delete%20my%20Gridwise%20account$/);
  });
});
