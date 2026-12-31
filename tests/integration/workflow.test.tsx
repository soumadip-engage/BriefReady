import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { DEFAULT_EXAMPLE_REQUEST } from '../../src/utils/constants';

describe('BriefReady connected UI workflow (React Testing Library)', () => {
  beforeEach(() => {
    window.location.hash = '#/';
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('rejects empty, whitespace-only, and oversized input safely without truncation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /^get started$/i }));
    const textbox = await screen.findByLabelText(/client project request/i);
    const analyzeBtn = screen.getByRole('button', { name: /analyze request/i });

    // Empty
    await user.click(analyzeBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/please paste a client project request/i);

    // Whitespace only
    await user.click(textbox);
    await user.paste('     \n   ');
    await user.click(analyzeBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/only spaces or blank lines/i);

    // Oversized (10,200 chars) — must NOT truncate
    const huge = 'Build a website. '.repeat(600);
    await user.clear(textbox);
    await user.click(textbox);
    await user.paste(huge);
    expect((textbox as HTMLTextAreaElement).value.length).toBe(huge.length);
    await user.click(analyzeBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/not truncated/i);
  });

  it('runs Try Example through the real engine, edits 2→5 pages, detects drift, pauses checklist, and restores original', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: /try example/i })[0]);

    // Landed on Review Dashboard with café request
    expect(await screen.findByRole('heading', { name: /café website/i })).toBeInTheDocument();

    // Edit the page count finding from "2 pages" to "Build a five-page website"
    const editBtn = screen.getByRole('button', { name: /edit page count & website build/i });
    await user.click(editBtn);

    const editInput = screen.getByLabelText(/edit requirement/i);
    await user.clear(editInput);
    await user.type(editInput, 'Build a five-page website');
    await user.click(screen.getByRole('button', { name: /save & verify evidence/i }));

    // Drift alert detected immediately
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unsupported proposed change/i);
    expect(alert).toHaveTextContent(/from 2 to 5/i);
    expect(alert).toHaveTextContent(/\+3 page/i);

    // Navigate to Checklist -> 2-page task is paused, NOT in active checkboxes!
    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('link', { name: /checklist/i }));
    expect(await screen.findByText(/paused \/ withheld tasks/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^2 pages$/i)).not.toBeInTheDocument();

    // Restore Original -> returns to active checklist!
    await user.click(screen.getByRole('button', { name: /restore original/i }));
    expect(await screen.findByLabelText(/^2 pages$/i)).toBeInTheDocument();

    // Toggle task completion -> only updates completion, never alters unclear booking
    const taskCheckbox = screen.getByLabelText(/^2 pages$/i);
    await user.click(taskCheckbox);
    expect(taskCheckbox).toBeChecked();
    expect(screen.getByText(/1 of 3 active tasks completed/i)).toBeInTheDocument();
  });

  it('edits, reorders, and switches Chat/Email formats for client questions', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /try example/i })[0]);

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('link', { name: /questions/i }));

    expect(await screen.findByRole('heading', { name: /client follow-up builder/i })).toBeInTheDocument();

    // Switch to Email format
    await user.click(screen.getByRole('button', { name: /^email$/i }));
    const preview = screen.getByLabelText(/client questions copy preview/i) as HTMLTextAreaElement;
    expect(preview.value).toContain('Subject: Quick clarifications');

    // Reorder question 2 up
    await user.click(screen.getByRole('button', { name: /move question 2 up/i }));
    // Add custom question
    await user.type(screen.getByLabelText(/new client question/i), 'Do you need a dark mode toggle?');
    await user.click(screen.getByRole('button', { name: /^add$/i }));
    await waitFor(() => {
      expect(preview.value).toContain('Do you need a dark mode toggle?');
    });
  });

  it('handles denied clipboard permission with selectable manual copy fallback', async () => {
    const user = userEvent.setup();
    const writeSpy = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeSpy, readText: vi.fn().mockRejectedValue(new Error('Denied')) },
    });

    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /try example/i })[0]);

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('link', { name: /export/i }));
    expect(await screen.findByRole('heading', { name: /copy verified outputs/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /copy complete project brief/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/permission was denied/i);

    // Check preview matches brief content exactly
    const preview = screen.getByLabelText(/complete project brief exact copy preview/i) as HTMLTextAreaElement;
    expect(preview.value).toContain(DEFAULT_EXAMPLE_REQUEST);
  });

  it('renders HTML/script payloads as safe plain text and clears session cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /^get started$/i }));

    const textbox = await screen.findByLabelText(/client project request/i);
    await user.click(textbox);
    await user.paste(
      '<script>window.__xss=true</script><img src=x onerror="window.__xss=true"> Build a 2-page website.',
    );
    await user.click(screen.getByRole('button', { name: /analyze request/i }));

    expect(await screen.findByRole('heading', { level: 1, name: /^website$/i })).toBeInTheDocument();
    expect((window as unknown as { __xss?: boolean }).__xss).toBeUndefined();
    expect(document.body.textContent).toContain('<script>window.__xss=true</script>');

    // Clear session
    await user.click(screen.getByRole('button', { name: /clear session/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /clear session/i }));
    expect(await screen.findByRole('heading', { name: /request input workspace/i })).toBeInTheDocument();
    expect((screen.getByLabelText(/client project request/i) as HTMLTextAreaElement).value).toBe('');

    // Verify private request text was NEVER written to localStorage or sessionStorage
    expect(window.localStorage.length).toBeLessThanOrEqual(1); // only theme key at most
    expect(window.localStorage.getItem('briefready-theme') ?? '').not.toContain('script');
    expect(window.sessionStorage.length).toBe(0);
  });

  it('warns locally about sensitive info BEFORE analyzing and lets user edit without echoing secrets', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /^get started$/i }));

    const textbox = await screen.findByLabelText(/client project request/i);
    const secretPass = 'TopSecretPass!42';
    await user.click(textbox);
    await user.paste(`Build a 2-page website. Admin password: ${secretPass}.`);

    const warning = await screen.findByRole('status', { name: /sensitive data warning/i });
    expect(warning).toHaveTextContent(/possible password/i);
    expect(warning).not.toHaveTextContent(secretPass);

    // User edits/redacts before analyzing -> warning disappears
    await user.clear(textbox);
    await user.paste('Build a 2-page website.');
    expect(screen.queryByRole('status', { name: /sensitive data warning/i })).not.toBeInTheDocument();
  });
});
