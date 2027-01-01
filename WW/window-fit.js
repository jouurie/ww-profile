/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 창 폭에 맞춰 화면 전체를 함께 키우고 줄인다: 1000px 0.94배, 1440px 1배, 3840px 1.3배. 휴대폰·태블릿 배치(900px 미만)는 그대로 둔다. */
(function () {
  var root = document.documentElement;
  function ratio(width) {
    if (width < 900) return 1;
    if (width <= 1440) return Math.max(.94, .94 + (width - 1000) / 440 * .06);
    return Math.min(1.3, 1 + (width - 1440) / 2400 * .3);
  }
  function apply() {
    var next = ratio(innerWidth).toFixed(4);
    if (root.style.getPropertyValue('--ww-fit') === next) return;
    root.style.setProperty('--ww-fit', next);
    root.style.zoom = next;
  }
  /* 화면에서 잰 픽셀을 스타일에 쓸 때 이 값으로 나눈다. */
  window.wwFit = function () { return parseFloat(root.style.getPropertyValue('--ww-fit')) || 1; };
  apply();
  addEventListener('resize', apply);
})();
