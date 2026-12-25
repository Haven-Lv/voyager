import { afterEach, describe, expect, it } from 'vitest';

import { requireBundledSiteAdapter } from '../../catalog/sites';
import { redactRoute } from '../../verbs/siteCheck/route';

const workbuddy = requireBundledSiteAdapter('workbuddy');

const ids = (selector: string | undefined) =>
  Array.from(document.querySelectorAll(selector ?? ':not(*)'), (el) => el.id);

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.className = '';
});

describe('WorkBuddy content markers', () => {
  it('separates user messages, assistant content and frame keys', () => {
    document.body.innerHTML =
      '<div class="cr-message-list" id="scroller">' +
      '<div class="cr-frame cr-frame--right" data-cr-frame="true" data-cr-frame-id="u-1">' +
      '<div class="cr-frame__content">' +
      '<div class="cr-self-message" id="user" data-user-message-id="u-1">Question</div>' +
      '</div></div>' +
      '<div class="cr-frame cr-frame--left" data-cr-frame="true" data-cr-frame-id="a-1">' +
      '<div class="cr-frame__content">' +
      '<div class="cr-agent" data-message-id="a-1" data-user-message-id="u-1">' +
      '<div class="cr-agent__body">' +
      '<div class="cr-agent__content" id="answer" data-assistant-content="true">' +
      '<div class="cr-collapse cr-collapse--completed" id="collapse-process"><div class="cr-collapse__header">已完成 20m 59s</div></div>' +
      '<div class="cr-reasoning" id="thought">Thinking</div>' +
      '<pre class="cr-code-block__pre" id="code"><code>const x = 1;</code></pre>' +
      '</div>' +
      '<div class="footer">46.45 credits</div>' +
      '</div></div></div></div></div>';

    expect(ids(workbuddy.selectors.scrollContainer)).toEqual(['scroller']);
    expect(ids(workbuddy.selectors.userTurn)).toEqual(['user']);
    expect(ids(workbuddy.selectors.assistantTurn)).toEqual(['answer']);
    expect(ids(workbuddy.selectors.thinkingBlock)).toEqual(['collapse-process', 'thought']);
    expect(ids(workbuddy.selectors.codeBlock)).toEqual(['code']);

    const keyAttr = workbuddy.export?.messageKey;
    expect(keyAttr).toBe('data-cr-frame-id');
    expect(document.querySelector('#user')?.closest(`[${keyAttr}]`)?.getAttribute(keyAttr!)).toBe(
      'u-1',
    );
    expect(document.querySelector('#answer')?.closest(`[${keyAttr}]`)?.getAttribute(keyAttr!)).toBe(
      'a-1',
    );
  });

  it('finds composer, composerRoot, sendButton, sidebar and generating marker', () => {
    document.body.innerHTML =
      '<div class="conversation-sidebar" id="sidebar">' +
      '<div class="_selected_1ufy3_20"><span class="_titleStatic_1ufy3_120" id="conv-title">My Chat</span></div>' +
      '</div>' +
      '<div class="cr-agent" data-message-processing="true" id="busy"></div>' +
      '<div class="cr-agent" id="idle"></div>' +
      '<div class="cr-input-container" id="composer-root">' +
      '<div data-slate-editor="true" role="textbox" id="composer"></div>' +
      '<div class="cr-input-toolbar"><div class="cr-input-toolbar__send" id="send"></div></div>' +
      '</div>';

    expect(ids(workbuddy.selectors.sidebar)).toEqual(['sidebar']);
    expect(ids(workbuddy.selectors.composerRoot)).toEqual(['composer-root']);
    expect(ids(workbuddy.selectors.composer)).toEqual(['composer']);
    expect(ids(workbuddy.selectors.sendButton)).toEqual(['send']);
    expect(ids(workbuddy.export?.generating)).toEqual(['busy']);
    expect(ids(workbuddy.export?.title)).toEqual(['conv-title']);
  });

  it('recognizes light and dark theme classes on html', () => {
    document.documentElement.className = 'light cb-light vscode-light';
    expect(document.querySelector(workbuddy.theme.lightSelector)).toBe(document.documentElement);
    expect(document.querySelector(workbuddy.theme.darkSelector)).toBeNull();

    document.documentElement.className = 'dark cb-dark vscode-dark';
    expect(document.querySelector(workbuddy.theme.lightSelector)).toBeNull();
    expect(document.querySelector(workbuddy.theme.darkSelector)).toBe(document.documentElement);
  });

  it('extracts conversation id and redacts /app/conversation/<id>', () => {
    const id = '2136017942280036352';
    expect(new RegExp(workbuddy.conversationIdPattern!).exec(`/app/conversation/${id}`)?.[1]).toBe(
      id,
    );
    expect(redactRoute(`https://www.workbuddy.cn/app/conversation/${id}?tab=1`, workbuddy)).toEqual(
      {
        route: '/app/conversation/:id',
        conversation: true,
      },
    );
  });
});
