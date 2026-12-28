const form = document.querySelector('#search');
const fromList = document.querySelector('#from');
const toList = document.querySelector('#to');
const message = document.querySelector('#message');
const boats = document.querySelector('#boats');
let network;

// A trip fits if it stops at "from" and later at "to".
function findBoats(from, to) {
  const found = [];
  for (const trip of network.trips) {
    const start = trip.stops.findIndex((stop) => stop.jetty === from);
    if (start === -1) continue;
    const end = trip.stops.slice(start + 1).find((stop) => stop.jetty === to);
    if (!end) continue;
    found.push({ trip, dep: trip.stops[start].dep, arr: end.arr });
  }
  // Times are zero-padded ("05:30", "24:20"), so text order is time order.
  return found.sort((a, b) => a.dep.localeCompare(b.dep) || a.arr.localeCompare(b.arr));
}

// Times after midnight are stored as 24:00 or later.
function showTime(time) {
  const [hours, minutes] = time.split(':');
  if (Number(hours) < 24) return time;
  return `${String(hours - 24).padStart(2, '0')}:${minutes} (next day)`;
}

function showDays(serviceId) {
  if (serviceId === 'MELA') {
    const dates = network.service_exceptions
      .filter((day) => day.add.includes('MELA'))
      .map((day) => new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
    return `Only on ${dates.join(', ')}`;
  }
  if (serviceId === 'SUN') return 'Sundays (and some holidays)';
  if (serviceId === 'NOFRI') return 'Monday to Thursday and Saturday';
  if (serviceId === 'NMK') return 'Tuesday, Thursday and Friday';
  return network.services.find((service) => service.id === serviceId).label;
}

function addLine(item, tag, text) {
  const line = document.createElement(tag);
  line.textContent = text;
  item.append(line);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  boats.replaceChildren();
  const from = fromList.value;
  const to = toList.value;
  if (!network) return;
  if (!from || !to) {
    message.textContent = 'Choose both a From jetty and a To jetty.';
    return;
  }
  if (from === to) {
    message.textContent = 'From and To are the same place. Choose two different jetties.';
    return;
  }
  const found = findBoats(from, to);
  const names = `from ${fromList.selectedOptions[0].text} to ${toList.selectedOptions[0].text}`;
  if (found.length === 0) {
    message.textContent = `There is no direct boat ${names}.`;
    return;
  }
  message.textContent = `${found.length} direct boats ${names}`;
  for (const { trip, dep, arr } of found) {
    const route = network.routes.find((r) => r.id === trip.route);
    const item = document.createElement('li');
    item.style.borderColor = route.colour;
    addLine(item, 'strong', `${showTime(dep)} to ${showTime(arr)}`);
    addLine(item, 'span', `Route: ${route.name}`);
    addLine(item, 'span', `Days: ${showDays(trip.service)}`);
    boats.append(item);
  }
});

try {
  const response = await fetch('data/network.json');
  if (!response.ok) throw new Error(response.status);
  network = await response.json();
  for (const jetty of network.jetties) {
    fromList.add(new Option(jetty.name, jetty.code));
    toList.add(new Option(jetty.name, jetty.code));
  }
} catch {
  message.textContent = 'The timetable could not be loaded. Reload the page to try again.';
}
