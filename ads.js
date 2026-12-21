/* Pubs AdMob pour Piano Rush (Capacitor). Sur le web, la pub est simulée (3 s). */
(function(){
  const cap=window.Capacitor,native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
  const AM=native&&cap.Plugins&&cap.Plugins.AdMob,plat=native?cap.getPlatform():'web';
  /* === AVANT LA PUBLICATION : mets TEST=false et remplace ces identifiants de TEST par les tiens (AdMob) === */
  const TEST=true;
  const IDS={
    android:{rewarded:'ca-app-pub-3940256099942544/5224354917',interstitial:'ca-app-pub-3940256099942544/1033173712'},
    ios:{rewarded:'ca-app-pub-3940256099942544/1712485313',interstitial:'ca-app-pub-3940256099942544/4411468910'}};
  let ready=false,canAds=true,games=0;
  async function init(){
    if(!AM)return;
    try{
      await AM.initialize({initializeForTesting:TEST});
      if(plat==='ios'){const t=await AM.trackingAuthorizationStatus();if(t.status==='notDetermined')await AM.requestTrackingAuthorization()}
      let c=await AM.requestConsentInfo();
      if(!c.canRequestAds&&c.isConsentFormAvailable)c=await AM.showConsentForm();
      canAds=c.canRequestAds!==false;ready=true;
    }catch(e){ready=false}
  }
  /* Vidéo récompensée : renvoie true si le joueur a gagné la récompense. */
  async function rewarded(){
    if(!native)return new Promise(r=>setTimeout(()=>r(true),3000));
    if(!ready||!canAds)return false;
    try{
      let got=false;
      const h=await AM.addListener('onRewardedVideoAdReward',()=>{got=true});
      await AM.prepareRewardVideoAd({adId:IDS[plat].rewarded,isTesting:TEST});
      const item=await AM.showRewardVideoAd();
      if(h&&h.remove)h.remove();
      return !!(item||got);
    }catch(e){return false}
  }
  /* Pub entre deux parties : une fois toutes les 3 parties. */
  async function maybeInterstitial(){
    games++;if(!native||!ready||!canAds||games%3)return;
    try{await AM.prepareInterstitial({adId:IDS[plat].interstitial,isTesting:TEST});await AM.showInterstitial()}catch(e){}
  }
  function privacy(){if(AM&&ready)AM.showPrivacyOptionsForm().catch(()=>{})}
  window.PRAds={init,rewarded,maybeInterstitial,privacy,native};
})();
