function skinOf(R) {
  const o = R.ch.o ?? {}, K = SKIN[R.ch.name], L = R.Lt, cool = cl(o.grey ?? 0, 0, 1), warmK = R.ch.name === "gogo" ? M.gogoHand : M.girlSkinWarm;
  let sk = M[K[0]], skS = M[K[1]];
  if (L.warm) { sk = mix(sk, warmK, 0.5); skS = mix(skS, M.amberRimT, 0.22); }
  else { sk = mix(sk, M.wallMoon, 0.2); skS = mix(skS, M.wallMoon, 0.24); }
  if (cool > 0) { sk = mix(sk, M.gogoTempleT, 0.62 * cool); skS = mix(skS, M.gogoTempleT, 0.5 * cool); }
  return { sk, skS, cool, lip: mix(mix(skS, M.girlStitch, 0.5), mix(sk, M.gogoTempleT, 0.3), cool * 0.75) };
}
