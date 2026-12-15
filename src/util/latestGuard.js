// Each call to start() takes the next number. The function it returns
// reports whether that call is still the newest one.
function createLatestGuard() {
  let latest = 0;

  return function start() {
    latest += 1;
    const myNumber = latest;

    return function isCurrent() {
      return myNumber === latest;
    };
  };
}

export default createLatestGuard;