/* Each id identifies a skill template across rolls. A seed pins the numbers and option order. */
globalThis.makeApplications = function makeApplications(seed = 0) {
  let state = 2166136261;
  for (const ch of String(seed)) state = Math.imul(state ^ ch.charCodeAt(0), 16777619) >>> 0;
  function integer(lo, hi) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return lo + Math.floor((state / 4294967296) * (hi - lo + 1));
  }
  function pick(items) { return items[integer(0, items.length - 1)]; }
  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = integer(0, i);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  const bank = [];
  const base = 'https://dlvu.github.io/';
  const pages = {core:'tools/', grad:'backpropagation/', conv:'cnns/', seq:'sa/', latent:'vae/',
    graph:'graphs/', rl:'slides/dlvu.lecture11.pdf', diff:'diffusion/'};
  // A slide map entry is an anchor on the question's own lecture, or a full URL when another lecture covers it better.
  function linkFor(id, page, fallbackAnchor) {
    const link = (globalThis.slideMap || {})[id] || fallbackAnchor;
    return link.startsWith('https://') ? link : page + link;
  }
  function card(id, topic, skill, prompt, answer, explanation, distractors = null, anchor = '') {
    answer = String(answer);
    bank.push({id:'app-' + id, topic, type:'Application', skill, prompt, answer,
      options:distractors ? shuffle([answer, ...distractors]) : null, explanation, source:linkFor('app-' + id, base + pages[topic], anchor)});
  }

  function scoreAlternatives(...values) {
    bank[bank.length - 1].numericAlternatives = values;
  }

  // A.1 · Separate the contributions arriving along different paths.
  {
    const x = integer(2, 5), y = integer(2, 6), k = integer(2, 5);
    const a = x * y, gradient = (2 * a + k) * y;
    card('shared-node', 'grad', 'Scalar backprop',
      `A shared node computes a = xy. Two heads return b = a² and c = ${k}a. For L = b + c, find ∂L/∂x at x = ${x}, y = ${y}.`,
      gradient, `The heads send 2a and ${k} back to a = ${a}. Their sum is ${2*a+k}. The local slope from x to a is y = ${y}, giving ${2*a+k} × ${y} = ${gradient}.`);
    scoreAlternatives(2*a*y, k*y, 2*a+k, (2*a-k)*y, (a+k)*y, gradient + y);
    const offset = integer(1, 4), factor = integer(2, 6);
    card('quotient-paths','grad','Scalar backprop',
      `A graph shares a = x + ${offset} between b = a² and c = a + ${factor}. It returns b/c. Which local-path expression computes its slope with respect to x?`,
      '2a/c − b/c²', 'The numerator sends back 1/c times 2a. The denominator sends back −b/c² times 1. Both paths meet at a, whose derivative with respect to x is 1.',
      ['2a/c + b/c²','2a/c − b/c','2a/c² − b/c²']);
    const g = integer(2, 5), h = integer(2, 4);
    card('two-heads','grad','Multiple outputs',
      `A module returns u = x² and v = xy. At x = ${x}, y = ${y}, the upstream derivatives are ∂L/∂u = ${g} and ∂L/∂v = −${h}. What is ∂L/∂x?`,
      2*x*g-y*h, `The first route contributes ${g} × 2 × ${x} = ${2*x*g}. The second contributes −${h} × ${y} = −${h*y}. Add them to get ${2*x*g-y*h}.`);
    scoreAlternatives(2*x*g, -y*h, 2*x*g+y*h, 2*x-y, x*g-y*h, -2*x*g-y*h);
  }

  // A.2 · Move between scalar components and vector-Jacobian products.
  {
    const x = integer(2, 7), g = integer(2, 5), h = integer(1, 4);
    card('local-jacobian','grad','Tensor backprop',
      'A layer returns yᵢ = xᵢbᵢ + bᵢ². Holding x fixed, which entry belongs at row i, column j of the Jacobian ∂y/∂b?',
      'xᵢ + 2bᵢ if i = j, otherwise 0',
      'Changing bⱼ reaches only yⱼ. Differentiate the product with x held fixed, then add the derivative of the square.',
      ['bᵢ + 2xᵢ if i = j, otherwise 0','xᵢ + 2bᵢ for every i and j','2xᵢbᵢ if i = j, otherwise 0']);
    card('broadcast','grad','Broadcast backward',
      `A layer adds the same bias b to three coordinates: yᵢ = xᵢ + b. The upstream gradient is [${x}, −${h}, ${g}]. What gradient reaches b?`,
      x-h+g, `All three outputs depend on the same scalar. Each local derivative is 1, so the contributions sum to ${x} − ${h} + ${g} = ${x-h+g}.`);
    scoreAlternatives(x+h+g, x-h, g-h, x+g, (x-h+g)/3, -h);
    const w0 = integer(2,5), w1 = integer(3,8);
    card('matrix-vjp','grad','Tensor backprop',
      `Using row vectors, y = xW. Row 2 of W is [${w0}, −${w1}]. The upstream derivative ∂L/∂y is [${g}, ${h}]. What is ∂L/∂x₂?`,
      w0*g-w1*h, `The two output coordinates have local slopes ${w0} and −${w1} with respect to x₂. Weight them by their upstream derivatives: ${w0} × ${g} − ${w1} × ${h} = ${w0*g-w1*h}. This is entry 2 of (∂L/∂y) Wᵀ.`);
    scoreAlternatives(w0*g+w1*h, w0*g, -w1*h, w0*h-w1*g, w0-w1, w0*g-w1);
    card('vector-rule','grad','Vectorized backward',
      'A layer squares elementwise after applying a shared matrix: z = Wx, y = z ⊙ z. All vectors are columns. Given the upstream gradient g at y, which expression gives the gradient at x?',
      'Wᵀ (2z ⊙ g)', 'First push g through the square by multiplying it elementwise by 2z. Then push the gradient through the linear map with its transpose.',
      ['Wᵀ (2x ⊙ g)','(Wᵀg) ⊙ (Wᵀg)','Wᵀ (z ⊙ z ⊙ g)']);
  }

  // A.3 · Shapes, sharing, and how successive strides dilate a field of view.
  {
    const k=pick([3,5]), s=pick([2,3]), p=integer(0,2), h=integer(23,39), w=integer(42,59);
    const batch=pick([4,8]), ci=pick([2,3]), co=pick([7,9]), oh=Math.floor((h+2*p-k)/s)+1, ow=Math.floor((w+2*p-k)/s)+1;
    const shape=(...dims)=>dims.join(' × ');
    card('conv-shape','conv','Output shape',
      `An NCHW tensor has shape ${shape(batch,ci,h,w)}. A layer applies ${co} filters of size ${k} × ${k}, stride ${s}, padding ${p} on every side, and dilation 1. Find the full output shape.`,
      shape(batch,co,oh,ow),`Count the valid kernel placements as floor((input + 2p − k)/s) + 1. This gives height ${oh} and width ${ow}. The batch stays ${batch} and the filters produce ${co} channels.`,
      [shape(batch,ci,oh,ow),shape(co,batch,oh,ow),shape(batch,co,oh-1,ow-1)]);
    const k2=pick([3,5,7]), rf=k+(k2-1)*s;
    card('conv-field','conv','Receptive field',
      `A 1D convolution uses width ${k} and stride ${s}. The next convolution uses width ${k2} and stride 1. With dilation 1, how many original input positions span an interior second-layer output?`,
      rf,`The first window covers ${k} inputs. Each additional first-layer position advances by its stride of ${s}. Total span = ${k} + (${k2} − 1) × ${s} = ${rf}.`);
    scoreAlternatives(k+k2-1, k*k2, k+k2*s, k2*s, k+(k2-1)*(s+1), k);
    card('conv-weights','conv','Shared parameters',
      `A Conv2D layer maps ${ci} input channels to ${co} output channels with ${k} × ${k} kernels, one bias per output channel and no groups. How many trainable scalars are there?`,
      co*(k*k*ci+1),`Each output channel needs ${k} × ${k} × ${ci} weights plus one bias. Multiplying by ${co} gives ${co*(k*k*ci+1)}. Sliding the filters reuses these weights.`);
    scoreAlternatives(co*k*k*ci, co*k*k+co, k*k*ci+co, co*k*k*ci+1, co*k*ci+co);
    const out=integer(6,15), min=(out-1)*2+k;
    card('conv-inverse','conv','Inverse shape',
      `A valid 1D convolution with width ${k}, stride 2 and dilation 1 produces ${out} outputs. Which pair lists all possible input lengths?`,
      `${min} and ${min+1}`,`An output exists at offsets 0, 2, …, 2 × (${out} − 1). The last window ends at length ${min}. One extra input still leaves the next window incomplete.`,
      [`${min-1} and ${min}`,`${min+1} and ${min+2}`,`${min-2} and ${min-1}`]);
  }

  // A.4 · Derive a scale from the requested moment rather than memorizing a gain.
  {
    const root=pick([4,8,16]), n=root*root, unit=pick([2,3,4]);
    card('init-forward','core','Forward initialization',
      `A linear neuron has ${n} inputs of zero mean and unit variance, zero bias, and independent weights sT independent of its inputs. Each T has zero mean and variance ${unit*unit}. Which positive s gives unit preactivation variance?`,
      `1/${root*unit}`,`The variance contributions add to ${n} × s² × ${unit*unit}. Set this equal to 1 and take the positive square root: s = 1/${root*unit}.`,
      [`1/${n*unit*unit}`,`1/${root}`,`${unit}/${root}`]);
    const fan=pick([8,16,32]), slope=pick([0.25,0.5,0.75]);
    card('init-leaky','core','Activation gain',
      `A symmetric, zero-mean preactivation u passes through a leaky ReLU with negative slope ${slope}. With ${fan} inputs of unit second moment and independent, centered weights, which weight variance preserves unit second moment after activation?`,
      `2 / [${fan}(1 + ${slope}²)]`,
      `Symmetry puts half of E[u²] on each side. The negative half is multiplied by ${slope}². The output second moment is ${fan} Var(w)(1 + ${slope}²)/2. Set it to 1 and solve.`,
      [`1 / [${fan}(1 + ${slope}²)]`,`2 / [${fan}(1 + ${slope})]`,`(1 + ${slope}²) / (2 × ${fan})`]);
    const fin=pick([8,16,24]), fout=pick([5,7,9]);
    card('init-backward','core','Backward initialization',
      `For y = Wx with ${fin} inputs and ${fout} outputs, consider only backward variance. Unit-variance upstream derivatives and centered independent weights give independent product contributions. W takes values +s and −s equally often. Which s keeps each input gradient at unit variance?`,
      `1/√${fout}`,`Each input receives a sum from ${fout} output coordinates. Each squared weight is s², giving gradient variance ${fout}s². Solve ${fout}s² = 1.`,
      [`1/√${fin}`,`1/${fout}`,`√${fout}`]);
  }

  // A.5 · Follow the contractions in cross-attention.
  {
    const q=integer(3,6), k=integer(9,15), d=pick([16,32]), v=pick([7,11,13].filter(value => value !== k)), heads=pick([2,4,8]);
    card('attention-output','seq','Cross-attention',
      `One head uses Q of shape ${q} × ${d}, K of shape ${k} × ${d}, and V of shape ${k} × ${v}. What is the shape of softmax(QKᵀ/√${d})V? Apply softmax along the key axis.`,
      `${q} × ${v}`,`QKᵀ compares every query with each key, making a ${q} × ${k} table. Its rows weight the ${k} value vectors. Each of the ${q} resulting vectors has ${v} components.`,
      [`${k} × ${v}`,`${q} × ${d}`,`${q} × ${k}`]);
    card('attention-storage','seq','Attention scores',
      `A decoder has ${heads} cross-attention heads. Each of ${q} target positions attends to all ${k} source positions. For one example, how many scalar attention weights are stored across heads?`,
      heads*q*k,`Each head has one weight per target–source pair, so it stores ${q} × ${k} values. Multiplying by ${heads} heads gives ${heads*q*k}.`);
    scoreAlternatives(q*k, heads*q*q, heads*k*k, heads*(q+k), heads*k, heads*q);
    const left=integer(1,4), right=integer(2,5), total=left+right, v1=integer(1,4)*total, v2=integer(5,8)*total;
    card('attention-values','seq','Attention readout',
      `A query has two attention logits ln(${left}) and ln(${right}), with corresponding scalar values ${v1} and ${v2}. After softmax, what scalar does the head return?`,
      (left*v1+right*v2)/total,`Exponentiating gives weights proportional to ${left} and ${right}. Normalize by ${total}. The weighted sum is (${left} × ${v1} + ${right} × ${v2}) / ${total} = ${(left*v1+right*v2)/total}.`);
    scoreAlternatives((right*v1+left*v2)/total, (v1+v2)/2, left*v1+right*v2, v1, v2, v1+v2);
  }

  // A.6 · A paired blank and a transfer question for every derivation in appendix B.
  card('vae-jensen-blanks','latent','Jensen derivation',
    'Let q mean q(z|x), and assume it covers the joint density. Starting from log p(x) = log E_q[p(x,z)/q], fill both slots: log p(x) [relation] E_q log[p(x,z)/q] = E_q log p(x|z) [operation] KL(q || p(z)).',
    '≥ and subtract','The logarithm is concave, so moving it inside the expectation gives a lower bound. The remaining term E_q log[p(z)/q] is the negative of the KL to the prior.',
    ['≤ and subtract','≥ and add','≤ and add'],'#slide-027');
  card('vae-jensen-tight','latent','Jensen equality',
    'For a fixed observation x, assume p(x) is positive and the true posterior is supported by q. Which condition makes the Jensen step in the ELBO derivation an equality?',
    'p(x,z)/q(z|x) is constant for q-almost every z',
    'Strict concavity of log makes equality possible when the importance ratio has no variation. Its mean is p(x), so the constant ratio implies q(z|x) = p(z|x) almost everywhere.',
    ['q(z|x) has zero mean','p(x|z) is Gaussian for all z','The prior has independent coordinates'],'#slide-027');
  card('vae-kl-blanks','latent','Posterior KL derivation',
    'Write log p(x) = E_q log[p(x,z)/q(z|x)] + E_q log[A/B]. Identify the numerator and denominator of the second ratio.',
    'A = q(z|x), B = p(z|x)','Multiplying the two ratios cancels q. Bayes’ rule then gives p(x,z)/p(z|x) = p(x). The second expectation is KL(q(z|x) || p(z|x)).',
    ['A = p(z|x), B = q(z|x)','A = q(z|x), B = p(z)','A = p(z), B = p(z|x)'],'#slide-034');
  {
    const gap=integer(1,9)/4, evidence=-integer(4,11);
    card('vae-gap','latent','ELBO gap',
      `For one observation, log p(x) = ${evidence} nats and KL(q(z|x) || p(z|x)) = ${gap} nats. What is its ELBO in nats?`,
      evidence-gap,`Log evidence equals the ELBO plus the divergence to the true posterior. Subtract the gap: ${evidence} − ${gap} = ${evidence-gap} nats.`,null,'#slide-034');
    scoreAlternatives(evidence+gap, evidence, evidence-2*gap, -gap, evidence+2*gap);
  }
  card('diff-bound-blanks','diff','Diffusion bound',
    'Write Z for the noisy trajectory and R = p(x,Z)/q(Z|x). For a forward process with full support, −log p(x) = −log E_[A] R [relation] E_[A](−log R). Fill the distribution and relation.',
    'A = q(Z|x), relation ≤','The proposal q cancels the denominator inside E_q R and leaves the marginal p(x). The function −log is convex, giving an upper bound when it moves inside the expectation.',
    ['A = q(Z|x), relation ≥','A = p(Z|x), relation ≤','A = p(Z|x), relation ≥'],'#slide-066');
  {
    const error=pick([2,4,6,8]), variance=pick([1,2,4]);
    card('diff-bound-cost','diff','Gaussian reverse step',
      `A reverse transition models one scalar with a Gaussian of fixed variance ${variance}. The target lies ${error} units from the predicted mean. How much does that residual contribute to negative log density, after dropping the normalization constant?`,
      error*error/(2*variance),`A Gaussian assigns a quadratic cost of residual²/(2 × variance). Substitute ${error}²/(2 × ${variance}) = ${error*error/(2*variance)}.`,null,'#slide-066');
    scoreAlternatives(error*error/variance, error/(2*variance), error*error/(2*variance*variance), error*error, error/variance, error*error*variance, error*error/(4*variance), 0);
  }
  card('gaussian-kl-blanks','diff','Gaussian KL derivation',
    'For X ∼ N(ν, τ²I) in d dimensions, expand E‖X−μ‖² around ν. Fill the missing terms: E‖X−μ‖² = [centered spread] + [mean offset].',
    'dτ² and ‖ν−μ‖²','Write X−μ as (X−ν) + (ν−μ). The cross term has zero expectation. Each of d centered coordinates contributes τ² and the deterministic offset contributes its squared length.',
    ['dτ and ‖ν−μ‖²','dτ² and ‖ν−μ‖','τ² and d‖ν−μ‖²'],'#slide-047');
  {
    const dx=integer(1,5), dy=integer(2,5), var0=pick([1,2,4]);
    card('gaussian-kl-value','diff','Equal-covariance KL',
      `Two 2D Gaussians have covariance ${var0}I. Relative to the first, the second mean shifts by [${dx}, −${dy}]. Compute KL(first || second) in nats.`,
      (dx*dx+dy*dy)/(2*var0),`Equal covariances cancel the trace and log-determinant terms. The remaining squared mean distance is ${dx}² + ${dy}² = ${dx*dx+dy*dy}. Divide by twice the variance, ${2*var0}, to get ${(dx*dx+dy*dy)/(2*var0)}.`,null,'#slide-047');
    scoreAlternatives((dx*dx+dy*dy)/var0, dx*dx/(2*var0), dy*dy/(2*var0), (dx+dy)/(2*var0), (dx+dy)**2/(2*var0), (dx-dy)**2/(2*var0));
  }
  card('conv-back-blanks','conv','Convolution backward',
    'Use zero-based indices for yₜ = Σᵢ kᵢ xₜ₊ᵢ, with i from 0 to K−1. For an interior xⱼ, its backward sum includes yₜ only when [range]. The local slope ∂yₜ/∂xⱼ in that range is [weight].',
    'j−K+1 ≤ t ≤ j and kⱼ₋ₜ','An output contributes only when its window contains j. Solving t + i = j gives i = j − t, which must lie between 0 and K − 1.',
    ['j ≤ t ≤ j+K−1 and kₜ₋ⱼ','j−K+1 ≤ t ≤ j and kₜ','j−K ≤ t ≤ j−1 and kⱼ₋ₜ'],'#slide-061');
  {
    const a=integer(2,4), b=integer(1,3), c=integer(3,6), u=integer(1,4), v=integer(2,5), w=integer(1,3);
    card('conv-back-value','conv','Convolution backward',
      `A width-3 valid cross-correlation uses k = [${a}, −${b}, ${c}] on five inputs, with yₜ = Σᵢ kᵢxₜ₊ᵢ. Upstream derivatives for outputs 0, 1, 2 are [${u}, ${v}, −${w}]. With zero-based indices, what is ∂L/∂x₂?`,
      u*c-v*b-w*a,`Windows 0, 1 and 2 touch x₂ at offsets 2, 1 and 0. Match the upstream values to k₂, k₁ and k₀: ${u} × ${c} − ${v} × ${b} − ${w} × ${a} = ${u*c-v*b-w*a}.`,null,'#slide-061');
    scoreAlternatives(u*a-v*b-w*c, u*c+v*b-w*a, u*c-v*b+w*a, u*c-v*b, u*c-w*a, -v*b-w*a, u*c);
  }

  // Additional lecture transfer problems in the same short application format.
  {
    const shrink=pick([0.25,0.5,0.75]), first=pick([2,4,8]), second=integer(1,4);
    card('noise-variance','diff','Shrink and noise',
      `For a fixed clean x, z₁ has noise standard deviation ${first}. Set z₂ = ${shrink}z₁ + ${second}ε with independent standard normal ε. What is Var(z₂ | x)?`,
      (shrink*first)**2+second**2,`Shrink the old noise amplitude to ${shrink} × ${first} = ${shrink*first}. Independent variances add: ${shrink*first}² + ${second}² = ${(shrink*first)**2+second**2}. The standard deviation would be the square root of that number.`);
    scoreAlternatives((shrink*first+second)**2, first**2+second**2, shrink*first**2+second**2, (shrink*first)**2, second**2, Math.sqrt((shrink*first)**2+second**2));
    const a=integer(1,4), b=integer(2,5), c=integer(1,5), center=integer(2,6);
    card('graph-aggregate','graph','Message passing',
      `A node stores ${center}. Its three neighbors send scalar messages ${a}, −${b} and ${c}. The update is h′ = ReLU(2h + sum(messages)). What is h′?`,
      Math.max(0,2*center+a-b+c),`Sum the messages to get ${a-b+c}. Add twice the old state to get ${2*center+a-b+c}. ReLU takes the maximum of that value and 0.`);
    scoreAlternatives(Math.max(0,center+a-b+c), Math.max(0,a-b+c), 2*center+a+b+c, 2*center, 2*center+a+c, Math.max(0,2*center+a-b));
    const reward=integer(1,5), next=integer(2,8)*2, gamma=pick([0.25,0.5,0.75]);
    card('bellman-target','rl','Bellman target',
      `A nonterminal transition gives immediate reward ${reward}. The target network evaluates the next state's two actions at ${next-2} and ${next}. With discount γ = ${gamma}, what is the one-step DQN target?`,
      reward+gamma*next,`Take the larger next-state action value, ${next}. The target adds discounted future value to the observed reward: ${reward} + ${gamma} × ${next} = ${reward+gamma*next}.`);
    scoreAlternatives(reward+next, gamma*next, reward+gamma*(next-2), gamma*(reward+next), reward+gamma*(next-1), reward);
    const n=pick([2,4,5]), eps=pick([0.2,0.4,0.8]);
    const prob=Number((1-eps+eps/n).toFixed(4));
    card('epsilon-greedy','rl','Exploration probability',
      `An ε-greedy policy has ${n} actions and a unique greedy action. With probability ε = ${eps} it samples uniformly from all actions, including the greedy one. What is the total probability of taking the greedy action? Give a decimal.`,
      prob,`Exploitation contributes 1 − ${eps}. The random branch also picks the greedy action with probability ${eps}/${n}. Their sum is ${prob}.`);
    scoreAlternatives(1-eps, eps/n, 1/n, eps, 1-eps/n, (1-eps)/n, 1);
  }
  return bank;
};

// Numeric training questions carry alternatives derived from the same sampled parameters.
globalThis.examNumericOptions = function examNumericOptions(question) {
  const values = new Map([[Number(question.answer), String(question.answer)]]);
  for (const candidate of question.numericAlternatives) {
    const value = Number(candidate.toFixed(5));
    if (Number.isFinite(value) && !values.has(value)) values.set(value, String(value));
    if (values.size === 4) break;
  }
  if (values.size !== 4) throw new Error('Insufficient distinct choices for ' + question.id);
  const choices = [...values.values()];
  let state = 2166136261;
  for (const ch of question.prompt) state = Math.imul(state ^ ch.charCodeAt(0), 16777619) >>> 0;
  for (let i = choices.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(state / 4294967296 * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
};
