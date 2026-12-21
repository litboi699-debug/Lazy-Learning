export function login(menu,enter) {
  menu.innerHTML = `<div class="login"><h1>Learn at your own pace.</h1>
    <p>Enter your username to continue where you left off.</p>
    <form><label for="username">Username</label>
    <input id="username" required maxlength="64" autocomplete="username" placeholder="Your username">
    <button class="submit">Continue</button><p class="hint">Use the same username on any computer.</p></form></div>`;
  menu.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const name = menu.querySelector('input').value.trim();
    if(name) enter(name);
  };
}
