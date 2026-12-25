import { DEALS_MAIL } from '@/lib/gateway-plans';
import { YC_URL } from '@/lib/site-links';
import { YCMark } from '../shell/marks';
import './deals-plate.css';

// The deals for new companies, on a plate like the signs in the station. The
// terms are Hub's, from lib/gateway-plans.ts.
export function DealsPlate() {
	return (
		<aside className="as-width" id="deals" aria-label="YC and startup deals">
			<div className="bl-plate">
				{['tl', 'tr', 'bl', 'br'].map((corner) => (
					<i key={corner} data-corner={corner} aria-hidden="true" />
				))}
				<div>
					<h2>YC company or startup?</h2>
					<p>Get the Team plan free. One deal for each company.</p>
				</div>
				<dl>
					<div>
						<dt>
							<YCMark />
							YC companies
						</dt>
						<dd>Up to 24 months</dd>
					</div>
					<div>
						<dt>Startups, open source</dt>
						<dd>6 months</dd>
					</div>
				</dl>
				<nav aria-label="Deals">
					<a className="as-start" href={DEALS_MAIL}>
						Ask for your deal
					</a>
					<a className="as-link" href={YC_URL}>
						Corsair on Y Combinator
					</a>
				</nav>
			</div>
		</aside>
	);
}
