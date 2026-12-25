import type { ReactNode } from 'react';
import { escapeJsonLd } from '@/lib/integration-seo';
import {
	CLAIM_HREF,
	DISCORD_URL,
	DOCS_URL,
	GITHUB_URL,
	MCP_URL,
} from '@/lib/site-links';
import { Brush } from '../drawing/paint/brush';
import { agentLogo } from '../kit/agent-mark';
import { Copy } from '../kit/controls';
import type { Questions } from './faq';
import { QuestionsList } from './faq';
import { Header } from './header';
import { Lettering } from './lettering';
import { YCMark } from './marks';
import { productPath, products, slugs } from './products';
import { Rails } from './rails';
import { Social, Stars } from './social';

export function Section({
	children,
	band = false,
	className = '',
	id,
}: {
	children: ReactNode;
	band?: boolean;
	className?: string;
	id?: string;
	// Its name in the page's tabs, when the title is too long for them.
	stop?: string;
}) {
	return (
		<section id={id} className={band ? 'as-band' : ''}>
			<div className={'as-width as-slice ' + className}>{children}</div>
		</section>
	);
}
export function FAQ({ groups }: { groups: Questions }) {
	const schema = {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: Object.values(groups)
			.flat()
			.map(([name, text]) => ({
				'@type': 'Question',
				name,
				acceptedAnswer: { '@type': 'Answer', text },
			})),
	};
	return (
		<Section className="as-faq as-half" id="faq">
			<h2>
				Frequently asked
				<br />
				questions.
			</h2>
			<QuestionsList groups={groups} />
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: escapeJsonLd(JSON.stringify(schema)),
				}}
			/>
		</Section>
	);
}
// The ending: rails from the apps, through one URL, to whichever agent.
const ends = {
	app: ['gmail', 'slack', 'github', 'notion', 'stripe', 'linear'].map(
		(id) => '/marks/' + id,
	),
	agent: ['claude', 'chatgpt', 'cursor', 'codex', 'openclaw', 'grok'].map(
		agentLogo,
	),
};
function Close() {
	return (
		<section className="as-end">
			<Rails />
			<div className="as-ends" aria-hidden="true">
				{(['app', 'agent'] as const).flatMap((side) =>
					ends[side].map((src, i) => (
						<i
							key={src}
							data-side={side}
							style={{ top: ((i * 7 + 3.5) / 42) * 100 + '%' }}
						>
							<img src={src} alt="" loading="lazy" />
						</i>
					)),
				)}
			</div>
			<div className="as-width as-close">
				<h2>One URL. Any agent.</h2>
				<div>
					<Copy text={MCP_URL} />
					<a className="as-start" href={CLAIM_HREF}>
						Start free
					</a>
				</div>
				<p>Paste the URL into your agent’s MCP settings, then sign in.</p>
			</div>
		</section>
	);
}
const X_URL = 'https://x.com/corsairdotdev';
const LINKEDIN_URL = 'https://www.linkedin.com/company/corsairdev';
const columns = {
	Product: [
		...slugs.map((slug) => [products[slug].name, productPath(slug)]),
		['Approvals', '/approvals'],
		['Reminders', '/reminders'],
		['One-click sign-in', '/sign-in'],
		['Corsair paid tools', '/paid-tools'],
		['Paid APIs', '/paid-apis'],
		['Pricing', '/pricing'],
	],
	Developers: [
		['Open-source SDK', '/developers'],
		['MCP gateway', '/mcp-gateway'],
		['Connect an agent', '/agents#connect'],
		['Webhooks', '/webhooks'],
		['Docs', DOCS_URL],
	],
	Resources: [
		['Use cases', '/use-cases'],
		['Skills', '/skills'],
		['Compare', '/compare'],
		['Blog', '/blog'],
	],
	Company: [
		['Security', '/security'],
		['Partners', '/partners'],
		['Built with Corsair', '/built-with'],
		['Brand', '/brand'],
	],
};
function Footer() {
	return (
		<footer>
			<div className="as-width as-foot">
				<div className="as-foot-brand">
					<strong>Connecting an agent?</strong>
					<p>
						<a href={'/agents#connect'}>Find your setup guide</a> or{' '}
						<a href={DISCORD_URL}>ask in Discord</a>.
					</p>
					<div className="as-social">
						<a href={X_URL} aria-label="Corsair on X">
							<Social name="x" />
						</a>
						<a href={LINKEDIN_URL} aria-label="Corsair on LinkedIn">
							<Social name="linkedin" />
						</a>
						<a href={GITHUB_URL} aria-label="Corsair on GitHub">
							<Social name="github" />
						</a>
						<a href={DISCORD_URL} aria-label="Corsair on Discord">
							<Social name="discord" />
						</a>
					</div>
					<a className="as-foot-deal" href="/pricing#deals">
						<YCMark />
						<span>
							<strong>YC company or startup?</strong>
							Get the Team plan free
						</span>
					</a>
				</div>
				<nav aria-label="Footer">
					{Object.entries(columns).map(([title, links]) => (
						<div key={title}>
							<strong>{title}</strong>
							{links.map(([label, url]) => (
								<a key={label} href={url}>
									{label}
								</a>
							))}
						</div>
					))}
				</nav>
			</div>
			<div className="as-legal as-width">
				<span>© 2026 Demeter AI, Inc.</span>
				<a href={'/privacy-policy'}>Privacy</a>
				<a href={'/terms-of-service'}>Terms</a>
			</div>
			<Lettering />
		</footer>
	);
}
export function Frame({
	children,
	closing = true,
	ownMain = false,
	page,
}: {
	children: ReactNode;
	closing?: boolean;
	ownMain?: boolean;
	// The homepage has its own width.
	page?: 'home';
}) {
	return (
		<div className="ah" data-page={page}>
			<Brush />
			<Header stars={<Stars />} />
			{ownMain ? children : <main>{children}</main>}
			<div className={closing ? 'as-finale fr' : 'as-finale'}>
				{closing && <Close />}
				<Footer />
			</div>
		</div>
	);
}
