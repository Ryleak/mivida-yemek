/** İş tamamlandığında kısa titreşim; desteklemeyen telefonda (iPhone) bir şey yapmaz. */
export const titret = () => {
  if ('vibrate' in navigator) navigator.vibrate(12);
};
