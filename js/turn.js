// 镜像坐标范围为 -1 到 1。起转、停转使用不同阈值，避免边缘反复触发。
export function sampleTurn(hand, x, now, blocked) {
    const elapsed = now - hand.sampleAt;
    const fresh = !hand.sampleAt || elapsed > 260;
    hand.sampleAt = now;
    hand.x += (x - hand.x) * (fresh ? 1 : -Math.expm1(-elapsed / 78));
    if (blocked || Math.abs(x) <= .12 || x * hand.x <= 0) {
        hand.turn = 0;
        hand.x = x;
        return;
    }
    const distance = Math.abs(hand.x);
    const threshold = !fresh && hand.turn * hand.x > 0 ? .12 : .18;
    const t = Math.min(1, (distance - .12) / .66);
    hand.turn = distance < threshold ? 0 : Math.sign(hand.x) * 1.48 * t * (.52 + .48 * t);
}

// 按时间平滑角速度，回中和反向时优先刹车。
export function easeTurn(speed, target, dt) {
    const braking = speed * target < 0 || Math.abs(target) < Math.abs(speed);
    const next = speed + (target - speed) * -Math.expm1(-dt / (braking ? .068 : .145));
    return !target && Math.abs(next) < .01 ? 0 : next;
}
