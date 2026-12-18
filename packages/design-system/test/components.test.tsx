/**
 * Markup, variants, states and accessible names. There is no approved DOM library, so keyboard and
 * focus behaviour is covered by the end-to-end suite and not here.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Alert,
  Badge,
  Button,
  ChoiceGroup,
  cleanPin,
  Dialog,
  Input,
  LinkRow,
  OrderCard,
  PinPad,
  ProgressSteps,
  QuantityStepper,
  STATUS_TONES,
  SummaryRow,
  TopBar,
} from '../src/index.ts';

const noop = () => {};

describe('Button', () => {
  it('is a plain secondary button by default', () => {
    expect(render(<Button>Go</Button>)).toBe('<button type="button" class="rs-btn">Go</button>');
  });
  it('has its variants, size and block', () => {
    const html = render(
      <Button variant="primary" size="lg" block>
        Pay
      </Button>,
    );
    expect(html).toContain('rs-btn rs-btn--primary rs-btn--lg rs-btn--block');
  });
  it('stays focusable when unavailable or busy', () => {
    expect(render(<Button unavailable>Pay</Button>)).toContain('aria-disabled="true"');
    const busy = render(<Button busy>Saving</Button>);
    expect(busy).toContain('aria-busy="true"');
    expect(busy).not.toContain(' disabled');
  });
});

describe('Badge and Alert', () => {
  it('maps every status to its tone', () => {
    expect(STATUS_TONES.ready).toBe('success');
    expect(
      render(
        <Badge tone="gold" size="lg">
          New
        </Badge>,
      ),
    ).toContain('rs-badge rs-badge--gold rs-badge--lg');
  });
  it('takes role="alert" only for danger', () => {
    for (const tone of ['info', 'success', 'warning'] as const) {
      expect(render(<Alert tone={tone} title="x" />)).not.toContain('role=');
    }
    expect(render(<Alert tone="danger" title="x" />)).toContain('role="alert"');
  });
});

describe('Input', () => {
  it('ties label, hint and error to the field', () => {
    const html = render(<Input id="n" label="First name" hint="Hint" error="Wrong" />);
    expect(html).toContain('<label for="n">First name</label>');
    expect(html).toContain('aria-describedby="n-hint n-error"');
    expect(html).toContain('aria-invalid="true"');
  });
});

describe('ChoiceGroup', () => {
  const html = render(
    <ChoiceGroup
      legend="Bread"
      type="single"
      hint="Choose 1"
      error="Choose a bread."
      selected={['a']}
      onChange={noop}
      options={[
        { id: 'a', label: 'Sourdough' },
        { id: 'b', label: 'Rye', soldOut: 'Sold out', price: '+$0.50' },
      ]}
    />,
  );
  it('is a fieldset named by its legend, with radios', () => {
    expect(html).toContain('<legend>Bread</legend>');
    expect(html).toContain('type="radio"');
    expect(html).toContain('Choose a bread.');
  });
  it('switches a sold out option off and says so', () => {
    expect(html).toContain('disabled=""');
    expect(html).toContain('Sold out');
    expect(html).not.toContain('+$0.50');
  });
});

describe('the other components', () => {
  it('names the dialog by its title and describes it by its body', () => {
    const html = render(<Dialog title="Cancel?" body="Sure" buttons={null} onDismiss={noop} />);
    expect(html).toMatch(/<dialog[^>]+aria-labelledby="(.+)-title"[^>]+aria-describedby="\1-body"/);
  });
  it('names stepper buttons and stops at the limits', () => {
    const at = (value: number) =>
      render(
        <QuantityStepper
          label="Quantity, Fries"
          value={value}
          min={1}
          max={10}
          lessLabel="Remove one Fries"
          moreLabel="Add one Fries"
          limitText="10 is the most"
          onChange={noop}
        />,
      );
    expect(at(1)).toMatch(/aria-label="Remove one Fries"[^>]*aria-disabled="true"/);
    expect(at(10)).toMatch(/aria-label="Add one Fries"[^>]*aria-disabled="true"/);
    expect(at(10)).toContain('10 is the most');
  });
  it('keeps the PIN in a password field and locks every key but Back', () => {
    const html = render(
      <PinPad
        labelledBy="p"
        accountName="sam"
        value="12"
        onChange={noop}
        onComplete={noop}
        onBack={noop}
        backLabel="Back"
        deleteLabel="Delete"
        locked
      />,
    );
    expect(html).toContain('type="password"');
    expect(html).toContain('autoComplete="current-password"');
    expect(html.match(/aria-disabled="true"/g)).toHaveLength(11);
    expect(cleanPin(' 1 2-3 4 5')).toBe('1234');
  });
  it('marks the current step', () => {
    const html = render(<ProgressSteps steps={['Received', 'Ready']} current={1} />);
    expect(html).toContain('<li class="le-steps--done">Received</li>');
    expect(html).toContain('<li aria-current="step">Ready</li>');
  });
  it('builds rows, cards and tabs', () => {
    expect(
      render(<LinkRow href="/item/1" onNavigate={noop} title="Wrap" trailing="$9.00" />),
    ).toContain('<a class="rs-list__row" href="/item/1">');
    expect(render(<SummaryRow total label="Total" amount="$1.00" />)).toContain('--total');
    const card = render(
      <OrderCard eyebrow={null} title="Order 3" meta="Placed" footer={null}>
        x
      </OrderCard>,
    );
    expect(card).toMatch(/<article class="rs-card" aria-labelledby="(.+?)">.*<h2 id="\1">Order 3/);
    const bar = render(
      <TopBar tabs={[{ href: '/', label: 'Orders (1)', current: true }]}>mark</TopBar>,
    );
    expect(bar).toContain('aria-current="page"');
  });
});

describe('tokens', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  it('come from the design system file itself, with no raw colours here', () => {
    expect(css).toContain("@import '../../../docs/design-system/tokens.css';");
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });
  it('uses no token that tokens.css does not define', () => {
    const tokens = readFileSync(
      new URL('../../../docs/design-system/tokens.css', import.meta.url),
      'utf8',
    );
    const local = ['--tone'];
    for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
      if (!local.includes(name!)) expect(tokens).toContain(`${name}:`);
    }
  });
});
