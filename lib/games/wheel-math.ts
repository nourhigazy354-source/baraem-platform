// حساب دوران العجلة: القطاع i يمتد من i*seg إلى (i+1)*seg باتجاه عقارب الساعة
// بدءاً من الأعلى (المؤشر). بعد تدوير العجلة بمقدار rot درجة، يصبح القطاع
// الواقع تحت المؤشر هو الذي مركزه عند (360 - rot mod 360).
export function rotationForIndex(currentRot: number, index: number, count: number, turns = 5): number {
  const seg = 360 / count;
  const center = index * seg + seg / 2;
  const base = currentRot - (currentRot % 360);
  return base + turns * 360 + (360 - center);
}

export function indexUnderPointer(rot: number, count: number): number {
  const seg = 360 / count;
  const pos = ((360 - (rot % 360)) % 360 + 360) % 360;
  return Math.floor(pos / seg) % count;
}
