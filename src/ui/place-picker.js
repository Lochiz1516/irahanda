/**
 * A text box that suggests places while you type.
 *
 * It follows the standard "combobox" pattern, so it also works with only a
 * keyboard or a screen reader: arrows move, Enter or Tab chooses, Escape closes.
 */

export function createPlacePicker(input, list, { search, emptyMessage }) {
  let matches = [];
  let active = 0;
  let chosen = null;
  let latestSearch = 0;

  function close() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function choose(place) {
    chosen = place;
    input.value = `${place.name}, ${place.region}`;
    close();
  }

  function highlight(index) {
    active = (index + matches.length) % matches.length;
    [...list.children].forEach((option, i) => {
      option.setAttribute('aria-selected', String(i === active));
      if (i === active) option.scrollIntoView({ block: 'nearest' });
    });
    input.setAttribute('aria-activedescendant', `place-${active}`);
  }

  function show() {
    list.replaceChildren(...matches.map((place, i) => {
      const option = document.createElement('li');
      option.id = `place-${i}`;
      option.role = 'option';
      const name = document.createElement('strong');
      name.textContent = [place.name, place.sinhala].filter(Boolean).join('  ');
      const region = document.createElement('span');
      region.textContent = place.region;
      option.append(name, region);
      // "mousedown" comes before the text box loses focus, "click" would come after.
      option.addEventListener('mousedown', (event) => {
        event.preventDefault();
        choose(place);
      });
      option.addEventListener('click', () => choose(place)); // sent by screen readers
      return option;
    }));
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    list.scrollIntoView({ block: 'nearest' }); // it may be below the edge of a small screen
    if (matches.length > 0) {
      highlight(0);
    } else {
      const message = document.createElement('li');
      message.className = 'empty';
      message.textContent = emptyMessage();
      list.append(message);
    }
  }

  input.addEventListener('input', async () => {
    chosen = null;
    matches = [];
    latestSearch += 1;
    const thisSearch = latestSearch;
    const text = input.value.trim();
    if (text.length < 2) {
      close();
      return;
    }
    const found = await search(text);
    // Ignore answers that arrive late, after more typing or after leaving the box.
    if (thisSearch !== latestSearch || document.activeElement !== input) return;
    matches = found;
    show();
  });

  input.addEventListener('keydown', (event) => {
    if (list.hidden || matches.length === 0) return;
    if (event.key === 'ArrowDown') highlight(active + 1);
    else if (event.key === 'ArrowUp') highlight(active - 1);
    else if (event.key === 'Enter') choose(matches[active]);
    else if (event.key === 'Escape') close();
    else return;
    event.preventDefault();
  });

  input.addEventListener('blur', () => {
    if (!list.hidden && matches.length > 0) choose(matches[active]);
    close();
  });

  return { choose, get place() { return chosen; } };
}
