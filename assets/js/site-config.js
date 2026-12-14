/**
 * site-config.js
 * Site-wide switches that are safe to keep in public JavaScript.
 * Never put secrets here: everything in this file is delivered to every visitor.
 */

export const SITE = {
  // true: the CV buttons download the PDF at cvPath. false: they read "Request my CV" and open an email instead.
  cvPublished: true,
  cvPath: 'assets/files/Lungani_Zungu_CV.pdf',
};
