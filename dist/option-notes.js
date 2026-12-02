// For each fixed-choice question, why each wrong option is wrong, keyed by the exact option text.
globalThis.optionNotes = {
 "c-adjoint": {
  "The derivative of u with respect to L": "This reverses the direction of the derivative. Backpropagation stores how the loss responds to u, not how u responds to the loss, because the loss is the scalar being differentiated.",
  "The derivative of u with respect to itself": "The derivative of u with respect to itself is always 1 and carries no information. The adjoint instead records downstream sensitivity, ∂L/∂u.",
  "The value of L before u was computed": "The adjoint is a derivative, not a stored forward value. It is computed in the backward pass and describes how L changes with u, rather than any earlier value of L."
 },
 "c-advantage": {
  "It guarantees a positive immediate reward": "Advantage concerns expected return, not immediate reward. An action can have positive advantage while giving zero or negative immediate reward if it leads to good states later.",
  "It always outperforms every other possible action": "Positive advantage is relative to the policy's average at that state, not to all alternatives. Another action may have an even higher advantage.",
  "Its probability under the policy equals one": "Advantage is about expected returns, not the policy's probabilities. A positive advantage says nothing about how likely the policy is to choose that action."
 },
 "c-affine-stack": {
  "One softmax transformation": "This confuses a nonlinearity with a linear map. Softmax is not affine, and stacked affine layers compose into another affine map, so no softmax is needed to reproduce them.",
  "One elementwise sigmoid": "A sigmoid is a nonlinear function, so it cannot reproduce an affine map for all inputs. Composing Ax + b maps gives another matrix times x plus an offset, which stays affine.",
  "One nearest-neighbor lookup": "A nearest-neighbor lookup is piecewise constant, not linear, so it cannot match a smooth affine map on every input. Multiplying the weight matrices and merging the offsets gives one affine layer."
 },
 "c-attention-cost": {
  "It doubles": "This treats cost as linear in length. Every one of n positions scores every one of n sources, so doubling n gives 4× the scores, not 2×.",
  "It stays constant": "This forgets that the score matrix depends on sequence length. The head dimension is fixed, but the number of query–key pairs is n × n and so grows with n.",
  "It grows by one head dimension": "This confuses the number of scores with the vector dimension. Scores form an n × n matrix, so growth is multiplicative in n, not an additive head dimension."
 },
 "c-attention-values": {
  "Queries": "This confuses what selects with what is selected. Queries only compute the scores that form the distribution; they are not the vectors being averaged.",
  "Keys": "This mixes up matching with content. Keys are compared with the query to produce the weights, but the weighted average is taken over the value vectors.",
  "Position indices": "Position indices are not averaged by attention. They may be encoded into the inputs, but the weights are applied to the value vectors that carry the content."
 },
 "c-audio-class": {
  "A position-specific filter followed by temporal sorting": "A position-specific filter would have to learn the cue separately for every location, so it is not shift-tolerant. Sorting the sequence in time also does not provide a detector that works wherever the cue occurs.",
  "A single last-sample classifier with no history": "Looking only at the last sample ignores everywhere else in the clip. A cue occurring earlier would be missed because there is no history.",
  "A pointwise rescaling followed by channel duplication": "Pointwise rescaling and channel duplication do not look at local patterns, and nothing summarizes the whole clip. Without a shared local detector and a global pool there is no position-independent evidence."
 },
 "c-baseline": {
  "It equals the largest possible return of that action": "This is a tuned oracle value that depends on the action, which would bias the gradient. A valid baseline must not depend on the sampled action.",
  "It is a fresh random action drawn from the policy": "A baseline is a deterministic function of state, not a sampled action. Drawing an action from the policy would make it depend on the action and break the zero-expectation argument.",
  "It is the derivative of the environment transition": "The baseline is subtracted from the return, so it is a number like an estimated state value. It has nothing to do with the environment's transition derivative."
 },
 "c-bernoulli": {
  "−log(p)": "This is the loss for an observed positive label, where the model's probability is p. For a negative label the observed outcome has probability 1 − p, so the loss uses that instead.",
  "log(1 − p)": "This drops the minus sign, giving a value that is negative or zero and that decreases as the prediction gets worse. Negative log-likelihood is −log of the probability of the observed outcome, here 1 − p.",
  "−log(1 + p)": "This mixes up the complement with the sum. The probability of a negative label is 1 − p, not 1 + p, which would exceed one, so the loss is −log(1 − p)."
 },
 "c-bidirectional-stream": {
  "Every embedding for the current word": "Embeddings depend only on the word itself, which has already arrived, so the current word's embedding is still available in a streaming setting.",
  "The hidden state summarizing earlier words": "This confuses the two directions. The forward state summarizing earlier words only needs words already seen, so it can still be computed live.",
  "All weights learned by the forward recurrence": "This overreaches: the forward recurrence only needs past words, so its weights and state remain usable. Only the backward recurrence needs future input."
 },
 "c-binary-decoder": {
  "A Gaussian mean; squared error": "A Gaussian mean with squared error assumes continuous data. For pixels that are exactly 0 or 1, the Bernoulli likelihood gives binary cross-entropy.",
  "A Poisson rate; Poisson negative log-likelihood": "A Poisson models nonnegative counts, but a binary pixel takes only two values with a probability. Its natural likelihood is Bernoulli, not Poisson.",
  "A softmax over all pixels; categorical cross-entropy": "A softmax over all pixels would force the pixels to compete to sum to one. Each binary pixel is its own Bernoulli variable, using a sigmoid and binary cross-entropy."
 },
 "c-border": {
  "A different filter is learned for every boundary": "The filter is the same everywhere because the weights are shared. The corner differs because its input patch contains padding zeros, not because its filter is different.",
  "The stride becomes larger near image corners": "Stride is a fixed layer setting and does not vary by location. The corner's output is smaller because zeros fill part of its patch.",
  "The corner always has fewer output channels": "Every spatial position has the same number of output channels, which is set by the layer's number of filters. The difference arises from the padding values in the input patch."
 },
 "c-broadcast-bias": {
  "Take the largest upstream entry": "A max would only pass the gradient from a single entry, ignoring the others. The bias affects every output, so its gradient collects the contributions from all of them.",
  "Multiply the upstream entries": "Multiplying would apply to a product relationship, not a copy. Each output depends on the bias with slope 1, so the multivariate chain rule adds the paths instead of multiplying them.",
  "Select the first upstream entry": "Selecting one entry would discard the influence of all the other outputs on the loss. Because the bias reaches every entry, the backward pass must sum all of them."
 },
 "c-causal-mask": {
  "Keys at i and later positions": "This reverses the mask. Allowing later keys would let position i see future inputs, including the token it must predict, which causal masking exists to prevent.",
  "Only keys strictly after i": "This gets the direction backwards and drops the current position. Causal attention allows i and earlier keys, and blocks the ones after i.",
  "Only keys sharing the same token value": "This confuses attention with token matching. The mask depends only on position, not on token identity, so tokens are visible whenever their index is at most i."
 },
 "c-channels": {
  "A full image from one input channel": "A filter sees only a local patch at each location, not a whole image. It also combines patches from all input channels, not just one.",
  "One spatial point across output channels only": "Combining across output channels is not what a filter does, since each output channel has its own filter. A filter sums over a spatial patch spanning all input channels.",
  "A disjoint batch of training examples": "Convolution processes each example independently, and examples are not mixed. The filter combines the local patch across input channels within a single example."
 },
 "c-cond-mean": {
  "σₜ u": "σₜ multiplies the noise, which has mean zero, so it contributes nothing to the mean. The old state u is scaled by γₜ, not σₜ.",
  "γₜ u + σₜ": "The noise has zero mean, so no σₜ is added to the mean. This also treats σₜ as a constant offset rather than a multiplier on a centered random variable.",
  "γₜ² u + σₜ²": "Squaring the coefficients applies to variances, not means. The mean is linear in u, giving γₜu, while σₜ² belongs to the variance and adds nothing here."
 },
 "c-conditional-vs-marginal": {
  "The conditional noise must itself have two peaks": "The noise is unimodal Gaussian. The two peaks come from the data itself, because the two clean values are mixed after averaging over them.",
  "A Gaussian perturbation gives the marginal zero variance": "A Gaussian perturbation has positive variance, so the marginal does not collapse to zero variance. The two data values remain separated, so two peaks can persist.",
  "Weak shrinkage immediately maps both clean values to zero": "Weak shrinkage keeps the values close to ±5 rather than mapping them to zero. Only strong shrinkage would pull both toward zero and merge the peaks."
 },
 "c-conv-back-range": {
  "Outputs before j − K + 1 are fed by zero padding": "The gradient range comes from which windows include x_j, not from padding. Even away from the borders, with no padding at all, the same set of K outputs depends on x_j.",
  "In a convolution, gradients only flow to later outputs": "Gradients flow back to an input from every output that reads it, and the range is defined by those windows. The restriction comes from where x_j sits inside the kernel window, not from a direction of flow.",
  "A stride of 2 skips every other output": "The question concerns a stride-one convolution with the sum over t. A stride of 2 would change which outputs exist, but it does not explain this particular range."
 },
 "c-conv-back-tap": {
  "i = t − j + 1, because the kernel is flipped first": "That index would have the kernel flipped, which is not the case in the formula given. The condition t + i − 1 = j gives i = j − t + 1.",
  "Every i survives, because each tap reads every input": "A tap reads only one input, x_{t+i−1}, so for a given t just one tap depends on x_j. All other terms are constant in x_j and have zero derivative.",
  "i = j, because kernel and input indices always match": "Kernel index and input index are tied only through t + i − 1 = j, so i equals j only when t = 1. In general i = j − t + 1."
 },
 "c-critic-transport": {
  "The restriction turns all generated samples into unit vectors": "A Lipschitz bound limits how fast scores change; it does not normalize samples to unit length. It restrains the critic function, not the data or the generated vectors.",
  "A bounded slope forces equal scores for every observation": "A bounded slope allows scores to vary, just not arbitrarily fast. Equal scores would make the critic useless, since it could not separate real from generated samples.",
  "The restriction makes the critic a normalized class probability": "The critic outputs unbounded real-valued scores, not class probabilities. The Lipschitz constraint prevents arbitrary score scaling instead of normalizing outputs to probabilities."
 },
 "c-detach-branch": {
  "Both branches double their contributions": "Cutting one edge cannot increase any contribution, since the stop-gradient only zeroes a path. The gradient is the sum of the remaining paths, which here is just the predictor path.",
  "Only the penalty contributes to its gradient": "This is backward. The stop-gradient is on the penalty edge, so the penalty path contributes zero and the predictor path is the one that remains.",
  "The forward penalty value becomes zero": "Stop-gradient affects only the backward pass. The forward penalty value is unchanged, and only the derivative along that edge is blocked."
 },
 "c-diff-fixed-q": {
  "It is the learned denoiser run in reverse": "The denoiser is the learned reverse model p, whereas q is the forward noising process, which is fixed. They run in opposite directions.",
  "It is the standard normal prior on z_T alone": "The standard normal prior concerns z_T alone, while q(ẑ | x) is the whole forward chain starting from x. Its parameters come from the noise schedule, not a prior.",
  "It shares its parameters with the reverse model p": "The forward process q has no shared parameters with p. It is fixed by the noise schedule, which is why only the reverse model needs training."
 },
 "c-diff-joint-factor": {
  "The product of forward steps q(z_t | z_{t−1})": "The forward steps q(z_t | z_{t−1}) describe the fixed noising process, not the generative model. The joint p(x, ẑ) is built from the model's own reverse transitions.",
  "p(x) times the product of p(z_t | x)": "That would factor the joint as if each latent were generated from the data, which is the forward direction. The model's joint starts from the prior at z_T and goes down.",
  "p(z₁) times the steps p(z_{t+1} | z_t)": "The conditioning direction is wrong: the model generates z_{t−1} from z_t, going from noise to data. Conditioning z_{t+1} on z_t would be the forward direction."
 },
 "c-dilation": {
  "The number of trainable weights per channel pair": "Dilation does not add taps, since the three-tap filter still has three learned weights. It only changes where those taps sample the input.",
  "The number of input channels mixed by each tap": "Channel mixing is set by the channel counts, not by dilation. A tap still sees the same input channels, and only the positions it reads are spread apart.",
  "The parameter-sharing rule across locations": "Weight sharing across positions is unchanged by dilation. The same three weights are still applied at every location, just with gaps between samples."
 },
 "c-dropout-test": {
  "Multiply its activation by 0.8": "This applies the old non-inverted dropout rule, where activations are scaled by the keep probability at test time. With inverted dropout that scaling was already done in training, so doing it again would shrink activations.",
  "Divide its activation by 0.8 again": "Dividing by 0.8 was the training-time correction, applied only to retained units. Repeating it at inference would inflate activations by 25% beyond what the following layers expect.",
  "Retain it randomly with probability 0.8": "Random masking is a training-time regularizer. Standard deterministic inference turns dropout off, because the expected activation already matches the undropped value."
 },
 "c-early-stop": {
  "Loss on the final test examples": "This would leak the test set into model selection. Choosing the checkpoint by test loss makes the final test score optimistic, so a separate validation set is used and the test set is kept for the final evaluation.",
  "The norm of the last input batch": "The norm of an input batch says nothing about generalization, because it does not depend on the model's quality. Early stopping watches how well the model performs on held-out validation data.",
  "The running sum of training time": "Elapsed training time grows monotonically and says nothing about overfitting. The stopping signal is the validation loss, which starts rising once the model overfits the training data."
 },
 "c-edges-feat": {
  "Mean embedding of the whole molecule": "A whole-molecule average is a graph-level quantity, not a property of one atom pair. The bond type is local to the edge and is what separates single from double.",
  "Position in the mini-batch": "Mini-batch position is a bookkeeping artifact, not a chemical property. It says nothing about how two atoms are bonded, so it cannot distinguish bond types.",
  "Number of optimization steps": "Optimization steps describe training progress, not the molecule. An edge feature must describe the relation between the two atoms, such as the bond type."
 },
 "c-elbo-gap": {
  "KL(p(z | x) ∥ q(z | x))": "This reverses the KL direction. The exact gap averages under the encoder q, not under the true posterior; the two directions generally give different values.",
  "KL(q(z | x) ∥ p(z))": "This compares the encoder with the prior, which is the regularizer inside the ELBO, not the gap. The gap is measured against the true posterior p(z | x).",
  "KL(p(z) ∥ q(z | x))": "This swaps in the wrong distributions entirely: it neither involves the true posterior nor averages under q. The gap between log p(x) and the ELBO is KL(q(z | x) ∥ p(z | x))."
 },
 "c-encoder-q": {
  "It defines the prior independently of the observation": "This mixes up the encoder with the prior. The prior p(z) is fixed in advance and ignores x, whereas qφ(z | x) is conditioned on the observation and approximates the posterior.",
  "It describes observations produced by a fixed latent": "That describes the decoder p(x | z), which maps a latent to a distribution over observations. The encoder runs the opposite way, taking x and returning a distribution over z.",
  "It computes the exact evidence of every observation": "This confuses the approximate posterior with the evidence. The exact p(x) requires an intractable integral over z, which is exactly why the VAE trains qφ and optimizes a bound instead."
 },
 "c-eps-ties": {
  "Exploitation is sampled once for each action": "This confuses sampling per action with total probability. Exploitation is a single event, and there is no per-action exploitation draw that raises the greedy probability.",
  "The largest Q-value is added to ε": "The greedy probability is not computed by adding the largest Q-value to ε. Q-values are not probabilities; the extra mass comes from exploration choosing the greedy action.",
  "Exploration samples only non-greedy actions": "If exploration only chose non-greedy actions, the greedy probability would be exactly 1 − ε. Here exploration is uniform over all four, so it includes the greedy action too."
 },
 "c-equivariance": {
  "Shifting the input keeps every feature at its old index": "That describes invariance to position, or no change in the response. Equivariance means the feature map moves with the input, so a shifted pattern appears at a shifted index.",
  "Shifting the input changes the learned filter weights": "Convolution weights are fixed parameters, and an input shift does not alter them. Equivariance is about the output moving with the input, using the same filter everywhere.",
  "Shifting the input reverses the order of the channels": "Channels index different filters and are unaffected by spatial shifts. Translation equivariance concerns spatial positions of responses, not the ordering of channels."
 },
 "c-fanout-check": {
  "The average gradient across its two uses": "An average would divide the total by the number of uses, but the chain rule adds path contributions. Perturbing the shared weight changes both uses together, so the full effect is the sum.",
  "The derivative through its first use alone": "Perturbing the stored weight changes both uses at once, not just the first. The finite-difference result therefore includes both contributions, not one alone.",
  "The larger absolute derivative of the two uses": "Taking the larger magnitude would ignore the other use, and could even have the wrong sign. The total derivative is the sum of both contributions, which is what the finite difference measures."
 },
 "c-flow-vs-ar": {
  "P is autoregressive and Q is flow-based": "This swaps the families. Flows produce a sample from noise through one invertible map, whereas autoregressive models must produce each pixel after the previous ones.",
  "P is a GAN and Q is a VAE": "A GAN does not provide an exact likelihood, and a VAE gives only a bound, so neither matches two models with exact likelihoods. The setup describes a flow and an autoregressive model.",
  "Both are autoregressive with different orderings": "Q is autoregressive, but P is not: it produces a sample by one invertible transformation of noise. That is the flow-based approach, not another pixel ordering."
 },
 "c-forget-gate": {
  "Input gate": "This confuses the write path with the carry path. The input gate scales the candidate being added, not the old cell state, which is multiplied by the forget gate in fₜ ⊙ cₜ₋₁.",
  "Output gate": "This confuses exposing memory with updating it. The output gate acts after the cell update, controlling how much of the new cell is read out, and never multiplies cₜ₋₁ directly.",
  "Candidate update": "This mistakes the new content for the carried memory. The candidate update is what gets added (scaled by the input gate); the old cell state is scaled by the forget gate."
 },
 "c-gan-parts": {
  "An encoder and a decoder; the decoder ends in a sigmoid": "An encoder and decoder are VAE components, not the two players of the GAN game. The scoring network is the discriminator, not a decoder.",
  "A generator and a critic; the critic ends in a softmax over classes": "A critic belongs to Wasserstein GANs and produces unbounded scores. The original objective uses a discriminator with a sigmoid output, not a softmax over classes.",
  "A policy and a value network; the value network ends in a ReLU": "Policy and value networks are reinforcement learning components, not GAN components. The original game is between a generator and a discriminator with a sigmoid output."
 },
 "c-gan-real": {
  "Reconstruct the original latent noise": "This confuses the discriminator with a latent-recovering model. The latent noise is an input to the generator, and the discriminator only sees samples and labels real or generated.",
  "Estimate the VAE posterior variance": "Posterior variance is a VAE encoder quantity. A GAN discriminator has no latent posterior; it is trained as a classifier of real versus generated examples.",
  "Compute a normalized image density": "A GAN is an implicit model and does not provide a normalized density. The discriminator outputs the probability that an input is real, not a density of images."
 },
 "c-global-readout": {
  "Average the node contributions": "A mean is unchanged by duplicating the graph, since the average of an identical repeated multiset is the same. It scales like a normalized quantity, not a total.",
  "Take the largest contribution": "The maximum stays the same when every contribution is duplicated, so the prediction would not double. It captures the extreme node, not the total.",
  "Take the median contribution": "The median of a duplicated multiset is unchanged, so the prediction would not double. Only a sum scales with the number of copies."
 },
 "c-graph-level": {
  "A separate output vector for each atom": "This is a node-level output. One vector per atom keeps its size tied to the number of atoms, so it is not a single fixed-size embedding for the whole molecule.",
  "A list containing one score per bond": "This is an edge-level output. One score per bond gives a variable-length list that grows with the molecule, not a fixed-size graph embedding.",
  "The ordered list of atom identifiers": "Atom identifiers are just labels, and an ordered list's length varies with molecule size. A graph embedding must come from combining learned node representations."
 },
 "c-graph-message": {
  "Every other graph’s final readout": "This confuses graphs in a dataset with neighbors in one graph. Message passing within a graph uses that graph's own nodes, not other graphs' readouts.",
  "All nodes sorted by their position in memory": "Memory order is arbitrary and has no meaning in a graph. Messages come from adjacent nodes, not from everything ordered by storage position.",
  "Its neighbors’ future-layer states": "Future-layer states do not exist yet when the layer is being computed. A synchronous layer uses neighbors' states from the previous layer to produce the next."
 },
 "c-graph-symmetry": {
  "Yes, a sufficiently wide first layer chooses a different ID for each vertex": "A wider layer cannot invent IDs. A permutation-invariant network gives symmetric vertices identical outputs, so no vertex is distinguished without extra information.",
  "Yes, the last vertex in storage receives all earlier updates": "Storage order is not part of the graph, and a permutation-invariant network cannot depend on it. The last-stored vertex has no special access to other updates.",
  "No, because node features cannot change during message passing": "Features can and do change during message passing; they just change identically at every vertex here. The symmetry persists because the updates are the same, not because features are frozen."
 },
 "c-image-double": {
  "The layer learns twice as many filter weights": "Parameter count depends on kernel size and channel counts, not image width. A wider image only gives more positions at which the same filter is applied.",
  "Each filter spans twice as many channels": "Filter depth is tied to the input channel count, which the question keeps fixed. A wider image does not add channels, only spatial positions.",
  "The output loses its spatial arrangement": "A convolution keeps spatial structure, so a wider input produces a correspondingly wider output map. Nothing about the layer flattens it."
 },
 "c-jensen-sampling": {
  "The prior p(z), independent of x": "The ELBO expectation is under q(z | x), not the prior. Sampling from the prior ignores x and would not estimate this expectation, giving a different quantity.",
  "The decoder distribution p(x | z)": "The decoder produces x given z, so it is not a source of z. The expectation is over z, which comes from the encoder.",
  "The true posterior p(z | x)": "The true posterior is intractable, which is why we use q. The ELBO is defined as an expectation under q(z | x), so z is sampled from the encoder."
 },
 "c-jensen-step-reason": {
  "log is convex, so the log of an expectation is at most the expectation of the log": "The log is concave, not convex, and concavity gives E[log X] ≤ log E[X]. The inequality direction stated here would be reversed.",
  "q(z|x) equals the true posterior, so both sides are equal": "Equality would hold only if q matched the true posterior, but the step is a general inequality that needs no such assumption. Jensen's inequality holds for any q.",
  "An integral and a logarithm can always be swapped": "Swapping a log and an integral is not generally valid. For a concave log, moving it inside the expectation only lowers the value, so equality is not guaranteed."
 },
 "c-kl-constant": {
  "The squared distance between the two means": "The squared distance between the means is one of the terms that depends on x through the integrand, not part of the constant. c collects only the normalizing terms.",
  "The expected squared distance E‖x − ν‖²": "E‖x − ν‖² is computed afterward as part of the expectation and is not a constant in the log-ratio. The constant c comes from the normalizers of the Gaussians.",
  "Nothing; c is zero for any pair of Gaussians": "The normalizing constants of two Gaussians with different σ and τ are not equal, so their log-ratio is nonzero. c is zero only when the two variances match."
 },
 "c-kl-direction": {
  "Q": "This is the weighting for KL(Q ∥ P), the reversed direction. In KL(P ∥ Q) the log-ratio log(P/Q) is averaged under P, and the two KLs generally differ.",
  "A uniform mixture of P and Q": "KL does not average under a mixture of the two distributions; that would be closer to a symmetric measure like Jensen–Shannon. KL(P ∥ Q) weights by P alone.",
  "The product P(x)Q(x), renormalized": "No product weighting appears in KL. The definition is Σ P(x) log(P(x)/Q(x)), an expectation under P, and the renormalized product is not even used."
 },
 "c-kl-route-gap": {
  "The gap is the KL from the prior to the encoder": "The gap is measured between the encoder and the true posterior, not the prior. The KL route shows ln p(x) − ELBO = KL(q(z|x) ‖ p(z|x)), a different quantity from KL to the prior.",
  "The ELBO can exceed ln p(x) whenever the KL term is negative": "A KL divergence is never negative, so the ELBO cannot exceed ln p(x). The identity confirms the bound ELBO ≤ ln p(x) with equality only at zero KL.",
  "The gap depends only on the decoder parameters": "The gap depends on how far q(z|x) is from the true posterior, which involves the encoder and the true posterior p(z|x), not the decoder parameters alone."
 },
 "c-kl-route-start": {
  "q(z|x) equals the prior at this stage of the derivation": "At this point q is an arbitrary distribution, not the prior. The wrapping is allowed because ln p(x) does not depend on z at all, whatever q is.",
  "Jensen's inequality turns the step into an equality": "Jensen's inequality yields an inequality, not an equality, and is not used here. The expectation is allowed simply because averaging a constant leaves it unchanged.",
  "The expectation runs over x, which is held fixed": "The expectation is over z, drawn from q(z | x), not over x. The point is that ln p(x) is constant in z, so averaging it over z changes nothing."
 },
 "c-kl-self-term": {
  "Each coordinate contributes τ, giving τd": "The deviation is squared, so each coordinate contributes the variance τ², not the standard deviation τ. The sum over d coordinates gives τ²d.",
  "It equals ‖ν‖² + τ², the second moment of x": "That is the second moment around zero, not around the mean ν. Here x is measured from its own mean ν, so the mean term drops out and only variance remains.",
  "It equals τ²/d because the noise is shared across coordinates": "The d coordinates are summed, not averaged, and each has its own independent noise. The result scales up with d as τ²d, not down."
 },
 "c-lazy-opt": {
  "Guarantee a convex training objective": "Seeing the graph in advance does not change the mathematics of the loss. Convexity is a property of the model and objective, so recording operations cannot guarantee it.",
  "Recover labels absent from the batch": "Labels are data and cannot be recovered from the computation graph. A lazy system can rearrange operations, but it cannot produce information that the batch never contained.",
  "Remove all gradient storage for free": "Gradient storage depends on which intermediate values the backward pass needs. A known graph can help reduce memory, but it cannot remove that need for free."
 },
 "c-memory-path": {
  "Stored information is overwritten by each candidate": "This would need an input gate near one. With the input gate near zero, the candidate adds almost nothing, so the old content is not overwritten.",
  "The output gate necessarily stays open": "The output gate is independent of the cell-state path. It controls whether the memory is exposed, so it may be closed while the cell content is perfectly preserved.",
  "The stored state is multiplied by zero each step": "This confuses forget gate near one with near zero. A near-zero forget gate would erase memory; a value near one keeps almost all of it each step."
 },
 "c-mode-collapse": {
  "Vanishing observation variance in a VAE": "Vanishing variance is a VAE decoder issue that would blur or sharpen outputs, not a generator that only emits one category. The symptom here, realistic but narrow output, is mode collapse.",
  "A label permutation across classes": "A label permutation is a class-ordering issue in supervised classification. The generator here gives good samples but only from one class, which is not a labeling error.",
  "A failure to normalize the softmax logits": "Softmax normalization is unrelated here: the symptom is limited diversity, not mis-scaled class scores. Realistic shoes for every noise vector point to mode collapse."
 },
 "c-model-families": {
  "Flow-based models such as RealNVP": "Flows also give exact likelihoods but via one invertible transformation with a Jacobian, generating the whole sample in a single pass. They do not factorize pixel by pixel.",
  "Implicit models such as GANs": "GANs are implicit models: they do not provide an exact likelihood. Their samples come from one forward pass through the generator.",
  "Prescribed latent-variable models such as VAEs": "VAEs optimize a lower bound rather than an exact likelihood, and they sample in one decoder pass. Neither exact likelihood nor sequential sampling fits them."
 },
 "c-momentum": {
  "An exact inverse of the Hessian": "This confuses momentum with second-order methods. Momentum stores only a running combination of past gradients, one extra number per weight, and never computes or inverts a Hessian.",
  "The best validation prediction": "The velocity has nothing to do with validation performance. It is a buffer of past gradients, updated only from training gradients, not a record of any checkpoint or prediction.",
  "A normalized copy of the input": "This mistakes the velocity for data preprocessing. It has the same shape as the weights, not the input, and holds a decaying sum of earlier gradients."
 },
 "c-node-embedding": {
  "One average embedding for the whole graph": "A single graph average discards per-vertex differences, so the classifier would produce the same output for every node. Node labeling needs distinct node representations.",
  "One scalar for the total edge count": "This confuses a graph-level statistic with node representations. One scalar for the whole graph cannot hold what is needed to label each vertex.",
  "One label-independent vector for every vertex alike": "A vector identical for every vertex gives the shared classifier identical input everywhere, so it could only predict one class for all nodes."
 },
 "c-opposing-paths": {
  "Takes two successive updates of opposite sign at new weights": "SGD does not process paths one after another or re-evaluate the loss between them. All contributions are computed at the current weights and summed into one gradient, here +4 + (−4) = 0.",
  "Uses the branch with larger activation": "Activation size does not select a branch. The multivariate chain rule adds the contributions of all paths, so +4 and −4 cancel to zero.",
  "Chooses one branch at random": "Backpropagation is deterministic and never picks a branch at random. It sums the contributions from every path, and here that sum is zero."
 },
 "c-per-token-mlp": {
  "Replacing token 3 with a different token": "Output 3 depends on input 3 in a per-token network, so changing token 3 changes the output. Only edits to other positions leave it alone.",
  "Swapping tokens 3 and 5": "Swapping tokens 3 and 5 places a different token in position 3, so output 3 changes. Only the content at position 3 matters in a per-token network.",
  "Inserting a new token before token 3": "Inserting a token before token 3 shifts token 3 to position 4, so position 3 now holds a different token and output 3 changes."
 },
 "c-permute-tokens": {
  "They remain at their original indices": "This would hold only if positions were encoded into the layer. Without positional information, outputs are tied to the tokens, so they move with them under permutation.",
  "They become identical across all indices": "This would need every query to see the same weighted average. Queries differ by content, so outputs differ, and they are not collapsed together by permuting the input.",
  "They reverse regardless of the permutation": "Reversal would only match if the permutation were itself a reversal. The outputs follow whatever permutation was applied, which is equivariance."
 },
 "c-pointwise": {
  "A width-three average pool with stride one": "Average pooling just smooths over three timestamps, so it mixes neighboring times and is not a learned affine map. The requirement is no mixing between timestamps.",
  "A dense transform of the flattened full sequence": "A dense layer on the flattened sequence connects every timestamp to every output, which does mix times. It also lacks weight sharing, so it is not the same transform at each step.",
  "An unmasked self-attention layer with equal scores": "Self-attention mixes information across all positions by weighting them, even with equal scores. The task allows no interaction between timestamps."
 },
 "c-policy-dist": {
  "The probability of reaching state s after action a": "This describes the environment's transition dynamics, not the policy. The policy gives the probability of choosing an action in a state, while the environment determines the next state.",
  "The return obtained whenever the agent chooses a": "This confuses the policy with an action-value. The return of an action is a Q-value; the policy only gives how likely each action is to be chosen.",
  "The probability that the observed reward is positive": "Rewards come from the environment, not the policy. The policy is a distribution over actions given the state and says nothing about reward signs."
 },
 "c-pool-vs-last": {
  "Early tokens now pass through more recurrent steps than late ones": "This reverses the effect. With the final state, early tokens go through many updates; averaging adds each timestep's state directly, so early tokens get a shorter path.",
  "The classifier receives one vector per timestep instead of one in total": "Averaging collapses the timesteps into one vector, which is the stated requirement. The classifier still receives one vector for the sequence, not one per step.",
  "The recurrent weights are no longer shared across timesteps": "Pooling changes only how states are combined afterwards. The recurrence is unchanged, so its weights are still shared across all timesteps."
 },
 "c-posterior-collapse": {
  "The sample identifies x exactly if its dimension is large": "If q(z | x) is the same for every x, no latent dimension can help: the sample is independent of x. Dimensionality cannot create information that the distribution does not carry.",
  "The sample forces the reconstruction term to zero": "The reconstruction term does not vanish; it depends on the decoder. The decoder can still model the average of the data, so reconstruction terms are just poor, not zero.",
  "The sample follows a different distribution for each input": "This is the opposite of the premise. The question says every input gets the same latent distribution, so the sample follows an identical distribution for all inputs."
 },
 "c-prior-holes": {
  "Good reconstruction requires a Gaussian decoder input": "Reconstruction only needs the decoder to work on codes the encoder produces; nothing requires the codes to be Gaussian. An ordinary autoencoder has no term pushing latents toward a Gaussian.",
  "A reconstruction loss forces every latent to have unit variance": "A plain reconstruction loss places no constraint on latent variance. Nothing pushes codes to unit variance, which is why Gaussian samples can land where the decoder never trained.",
  "Poor samples prove that the decoder ignored every training code": "Poor samples do not show the decoder ignores codes. It decodes training codes well; it simply has no guarantee at latents outside the region the encoder occupies."
 },
 "c-qvalue": {
  "By repeatedly taking a in every state": "Qπ forces only the first action to be a. After that, actions follow the policy π, not a repeated action.",
  "By drawing uniformly at every step": "The superscript π means later actions follow the policy, not a uniform random draw. Uniform behavior would define a different quantity.",
  "By selecting the action with the largest immediate reward": "Q-values are about expected return under the policy, not greedy immediate rewards. Later actions are drawn from π, not chosen to maximize the next reward."
 },
 "c-ranking-vs-loss": {
  "It has changed more class decisions from wrong to right": "Fixed predicted classes mean no decision flipped, so accuracy is unchanged. Cross-entropy can still improve through more confident probabilities on the true labels, which this option gets backward.",
  "Its output probabilities now sum to more than one": "Softmax outputs always sum to one, so this cannot occur in a valid classifier. Cross-entropy improves because the probability given to the true label goes up, not because the probabilities sum to more than one.",
  "It reports the same probability for every class": "Giving all classes the same probability would make the winning class ambiguous. A uniform output also gives a poor, constant loss, not an improvement, so it cannot explain a gain while the predicted classes stay fixed."
 },
 "c-reinforce-sign": {
  "Along the gradient of its log probability": "This would apply when the return exceeds the baseline. Here G − b(s) is negative, so the contribution is reversed, lowering the action's probability.",
  "Along the gradient of the next state coordinates": "The update is along the gradient of the log probability of the action, scaled by G − b(s), not along state coordinates. The next state is not part of the score.",
  "Exactly zero because the return is below average": "A below-baseline return still gives a nonzero weight, just a negative one. Only a return equal to the baseline would contribute zero."
 },
 "c-relabel": {
  "The first row in both files regardless of vertex identity": "This ties correspondence to row order, which relabeling changes. Equivariance matches the same vertex across files, not the same row index.",
  "Only embeddings at nodes of maximum degree": "Equivariance applies to every node, not just a special subset. Each vertex's embedding follows it through relabeling, whatever its degree.",
  "Only the sums of embeddings across the entire dataset": "Dataset-wide sums are invariants of the whole collection, so they would not reveal anything about per-node correspondence. Equivariance concerns each vertex's own embedding."
 },
 "c-relative-offset": {
  "Query 5, key 3": "This reverses the order. Query 5, key 3 has offset 3 − 5 = −2, the opposite sign of +2, so it receives a different bias.",
  "Query 8, key 5": "This keeps the key but not the offset. Query 8, key 5 has offset −3, so it does not match +2; both indices must shift together.",
  "Query 3, key 8": "This swaps the query and key roles of the original pair. Query 3, key 8 has offset +5, not +2, so a different bias applies."
 },
 "c-relu-back": {
  "The incoming derivative unchanged": "Passing the gradient through unchanged is correct only where ReLU's input is positive and its slope is 1. For negative inputs the output is constantly zero, so the slope is zero.",
  "The negative of the incoming derivative": "Negating the gradient would require a negative local slope. ReLU's slope is 0 for negative inputs, so the product is zero, not a sign flip.",
  "The absolute incoming derivative": "Taking an absolute value is not part of ReLU's backward rule. The local derivative on the negative side is 0, so the upstream derivative is multiplied by 0."
 },
 "c-reparam": {
  "z = ε, with ε drawn from N(0, 1)": "Dropping μ and σ makes z pure noise, so the reconstruction loss has no path back to the encoder outputs. The sample must be built as μ + σε.",
  "z = μ, with σ used only at inference": "Using only μ gives a deterministic code with no sampling, so the latent distribution is no longer Gaussian with spread σ. σ would also receive no gradient from the reconstruction loss.",
  "z = stop-gradient(μ + σ × ε)": "A stop-gradient blocks backpropagation through z by design, so neither μ nor σ would receive a reconstruction gradient. The expression is right, but the stop-gradient defeats the purpose."
 },
 "c-return": {
  "Increases every reward immediately received": "The discount factor does not change the immediate reward, which has weight γ⁰ = 1. It only shrinks the weights on rewards further ahead.",
  "Increases the chance of random exploration": "This confuses discounting with exploration. γ weights future rewards in the return, while exploration is controlled by something like ε or policy entropy.",
  "Leaves all future reward weights unchanged": "The weights on future rewards are γᵏ, so lowering γ shrinks them, and more strongly the further away they are. They do not remain unchanged."
 },
 "c-reverse-start": {
  "Draw a labeled clean image from the training batch": "Generation creates new samples, so it cannot start from a training image. It begins from pure noise sampled from the known prior and denoises it.",
  "Pick the unobserved noise used for a particular photo": "The noise tied to one photo is the training-time forward noise, which is not known at generation. Generation draws a fresh latent from the prior rather than recovering any particular noise.",
  "Set every pixel equal to its training-set label": "Diffusion models are unlabeled by default and pixels have no label to copy. Generation begins from random Gaussian noise, not from a deterministic setting."
 },
 "c-rf-def": {
  "Output positions sharing the unit’s value": "This reverses the direction of the relationship. The receptive field is a set of inputs that influence the unit, not a set of outputs that share its value.",
  "Weights receiving nonzero gradients on this batch": "Gradient sparsity on a particular batch is an empirical effect and not the definition. The theoretical receptive field comes from the network's connectivity, whatever the weights or data.",
  "Positions selected by the final classifier": "The final classifier does not define a receptive field. It is a property of one unit's connectivity back to the input, set by kernels, strides and depth."
 },
 "c-rl-variance": {
  "A missing derivative of the action index": "The action index is discrete and no derivative is needed; the gradient is taken with respect to policy parameters. The scenario is about randomness in sampled returns.",
  "A deterministic action-selection rule": "A deterministic rule would not produce the same state-action pair with varying outcomes in this way. The variability comes from random environment events, not from the action rule.",
  "A guarantee of biased gradients": "Variance does not mean bias. The estimator can be unbiased and still have noisy individual samples, and this example shows spread, not systematic error."
 },
 "c-rnn-share": {
  "The number of recurrent state updates": "This mixes up parameters with computation: the number of state updates is one per token, so it grows from 100 to 200 while the shared weights stay the same.",
  "The number of input embeddings read": "This treats the reads as fixed, but there is one embedding lookup per token, so processing 200 tokens reads twice as many as 100 do.",
  "The unrolled path length from first token to last": "This ignores that unrolling lengthens with the sequence: the path from the first token to the last passes through one more recurrent step per added token, so it doubles."
 },
 "c-saved-values": {
  "a": "Using a would give the slope of a with respect to b. For u = a × b, the derivative with respect to a is the other factor, b.",
  "a × b": "The product a × b is the output u, not the local slope. The slope of u with respect to a is b, so a × b would scale the gradient incorrectly.",
  "a + b": "A sum is the local rule for addition, where each input gets slope 1. For multiplication, ∂u/∂a = b, so the saved value is b."
 },
 "c-seed-gradient": {
  "Zero, since the loss has no children": "Having no children does not mean the loss has zero derivative with respect to itself. A zero seed would zero out every gradient in the graph, so no learning signal would flow.",
  "L, since the loss is the final value": "The seed is a derivative, not the loss value. The derivative of L with respect to L is 1 whatever L is, so backpropagation starts from 1.",
  "−1, since training minimizes the loss": "The minus sign belongs to the update step, where the optimizer subtracts the gradient. Backpropagation computes the plain derivative, so it starts from +1."
 },
 "c-shared-noise": {
  "It decreases by 2ab": "Sharing ε makes the terms perfectly positively correlated, so the covariance term is positive. This raises the variance above a² + b² rather than lowering it.",
  "It stays equal to a² + b²": "With the shared draw the sum is (a + b)ε, whose variance is (a + b)² = a² + b² + 2ab. Independence would be needed for the variance to equal a² + b².",
  "It becomes independent of a and b": "The variance clearly depends on a and b: it becomes (a + b)². Reusing one draw changes the amount, not the dependence on the coefficients."
 },
 "c-shrink": {
  "σₜ": "σₜ scales the fresh noise added after shrinking, not the old sample. It sets the standard deviation of the new noise term, not how much the previous state is reduced.",
  "σₜ²": "σₜ² is the variance of the fresh noise term. It describes how much randomness is added, rather than a multiplier on the old sample.",
  "εₜ": "εₜ is the standard Gaussian draw itself, the random input. It is neither a deterministic scaling factor nor applied to the old state; γₜ does the shrinking."
 },
 "c-sigma-vs-var": {
  "σ": "σ is the standard deviation of σε, not its variance. Variance is the square, so scaling by σ multiplies the variance by σ².",
  "√σ": "√σ has the wrong scaling: a variable multiplied by σ has variance scaled by σ², not by the square root of σ. Variance grows quadratically in the multiplier.",
  "1 + σ": "Variance does not shift by a constant; a multiplier σ changes it by a factor, since ε is centered with variance 1. The result is σ², not 1 + σ."
 },
 "c-sigmoid-stack": {
  "Its sign flips at every sigmoid": "A sigmoid's slope is always positive, so it never flips the gradient's sign. Saturation instead makes that slope close to zero, which shrinks the magnitude.",
  "It grows because saturation increases curvature": "Saturation means the sigmoid curve is nearly flat, which reduces the slope rather than raising it. The product of many near-zero slopes shrinks, giving a vanishing gradient.",
  "It stays equal to the last unit’s derivative": "The chain rule multiplies the slopes of all units along the path, not just the last one. With many saturated units, the product keeps shrinking toward zero."
 },
 "c-skip-forward": {
  "The learned reverse model already knows the exact original path": "Training pairs come from the forward process, which is chosen in advance. The reverse model is learned and plays no role in building the noisy input at step 70.",
  "Every intermediate noise draw is identical to the last draw": "The draws are independent, not identical. Their combination is still Gaussian, so the step-70 marginal can be sampled in a single step.",
  "Every forward transition is exactly invertible given only z₇₀": "Given only z₇₀, the original path is not recoverable, since noise destroys information. The shortcut works through the forward Gaussian conditional given x, not through inversion."
 },
 "c-softmax-shift": {
  "The sum of exponentiated logits": "This mistakes a cancelling factor for an invariant. Shifting every logit by the maximum scales each exponential by a common constant, so the sum of exponentials changes too, and only the ratios stay fixed.",
  "Each individual logit": "Subtracting the maximum literally changes every logit's value, since each one is reduced by the same amount. What survives is the probability vector, because softmax depends only on differences between logits.",
  "The Euclidean norm of the logits": "The shift moves all logits by the same constant, which generally changes their Euclidean norm. Only quantities depending on logit differences, such as the softmax probabilities, are unaffected."
 },
 "c-sparse-credit": {
  "Deciding how many coordinates belong in the maze map": "That is a state-representation question, which is unrelated to credit assignment. The difficulty here is attributing the delayed reward to earlier decisions.",
  "Forcing every nonterminal state to have positive reward": "Credit assignment does not require dense rewards. Forcing positive reward in every state would change the task rather than solve how a final reward is attributed.",
  "Converting the terminal reward into a supervised action label": "This is not the issue, because the terminal reward does not give per-action labels. Credit assignment is about inferring which early actions mattered, and that label is not available."
 },
 "c-sqrt-source": {
  "Independent standard deviations add, and the variance is their square root": "It is variances that add for independent noises, not standard deviations. The scale is then the square root of the summed variances, since a multiplier acts as a standard deviation.",
  "The second shrink factor applies to the second noise draw only": "Both noise terms are already included, with the shrink γ₂ applied only to the first draw. The combined scale comes from summing both variances, not from a factor on one draw.",
  "A Gaussian sum always has variance one before rescaling": "A sum of independent Gaussians has variance equal to the sum of the variances, which here need not be one. The single-draw scale is the square root of that total."
 },
 "c-stack-fields": {
  "Each input coefficient is independently duplicated": "Nothing is duplicated independently. The two layers compose, and the extra reach comes from overlapping neighborhoods in the intermediate layer, not from copying coefficients.",
  "The second layer multiplies the two kernel widths": "Stacked receptive fields add, not multiply. Two width-three layers give 3 + 3 − 1 = 5 positions, whereas multiplication would give 9.",
  "Padding inserts two trainable input positions": "Padding adds fixed zeros and no trainable positions. The receptive field of five arises from overlapping intermediate windows, which holds even without padding."
 },
 "c-stride": {
  "One input position": "A step of one input position is stride one. Stride three moves the kernel by three input positions between neighboring outputs, which reduces the output length.",
  "Three output channels": "Output channels are the number of filters, not the movement of the kernel. Stride is spacing along the input grid and is independent of the channel count.",
  "One kernel width regardless of its size": "The kernel step is set by the stride, not by the kernel width. A width-three kernel with stride three happens to match, but a different width would not change the step."
 },
 "c-subject-split": {
  "Assign individual windows to more folds": "Spreading windows over more folds still lets the same sleeper appear in training and evaluation. The leak is between people, not between windows, so the split must be made by sleeper.",
  "Use shorter windows within each sleeper": "Shorter windows do not remove the person-specific signal, and neighboring windows from one sleeper stay correlated. The model can still recognize the individual, so the split must separate sleepers.",
  "Balance the label counts in each batch": "Balancing labels in batches affects class frequency, not who appears in train and test. It leaves the leak intact, since the same sleepers remain on both sides."
 },
 "c-sum-invariant": {
  "Concatenation in arrival order": "This depends on order, since concatenating in arrival order yields a different vector when the neighbors are permuted. It is not permutation invariant.",
  "Selecting the last vector": "Choosing the last vector depends on how the neighbors are listed, so a reordering can change the result. It is not order invariant.",
  "Applying a position-specific weight to each vector": "A position-specific weight attaches different weights to slots, so permuting the vectors changes which weight each gets. Sharing one weight across all vectors would be needed."
 },
 "c-sum-mean": {
  "Mean": "Mean normalizes by the neighbor count, so two copies of v and four copies of v both average to v. The count is lost.",
  "Elementwise maximum": "Elementwise maximum returns v for both multisets since repeating the same value does not raise the maximum, so the counts cannot be told apart.",
  "Elementwise minimum": "Elementwise minimum returns v for both multisets, because duplicating a value never changes the minimum. Only sum retains the multiplicity."
 },
 "c-terminal-bootstrap": {
  "r plus the largest Q-value of the starting state": "This bootstraps from the starting state, which is wrong twice: the continuation should come from the next state, and at a true terminal state it is dropped.",
  "The largest Q-value of the terminal state without r": "This drops the reward but keeps a value. At a true terminal state no future return exists, so the immediate reward is kept and no Q-value is added.",
  "Zero regardless of the terminal reward": "The terminal reward is still received. Only the continuation term vanishes, so the target is r, not zero."
 },
 "c-time-input": {
  "It identifies the clean training example uniquely": "The step index says how noisy the input is; it does not identify any specific training example. Many different clean images can correspond to the same step.",
  "It reveals the exact Gaussian noise that was drawn": "The timestep gives only the noise level, not the particular draw ε. Revealing the exact noise would make the denoising task trivial, which is not the point.",
  "It replaces the need to observe the noisy input": "The network still needs the noisy input as its main signal. The step index merely tells it how strongly that input is corrupted, as an addition rather than a replacement."
 },
 "c-two-hops": {
  "Yes, synchronous updating covers the entire connected component": "A connected component is only covered after enough layers. Two one-hop layers reach nodes within two edges, so D at distance three is out of range.",
  "Yes, the same weights are used at D and A": "Sharing weights does not move information any faster. Parameter sharing only means the same function is applied at each node; reach is set by the number of layers.",
  "No, a node can never receive information beyond one hop": "Each layer moves information one hop, but several layers compose. Two layers reach two hops, so nodes at distance one or two can affect A, though D at three cannot."
 },
 "c-uniform-attention": {
  "The sum of the unmasked keys": "This confuses keys with values. Keys only determine the scores; the output combines the value vectors, and with weights summing to one it is an average, not a sum.",
  "The value nearest to the query vector": "This imagines a hard nearest-neighbor selection. Softmax with equal scores gives equal weights to all unmasked values rather than favoring one.",
  "A zero vector regardless of the values": "Equal scores do not cancel anything. Softmax gives each key probability 1/m, so the output is the mean of the values, which is generally nonzero."
 },
 "c-vae-sample": {
  "Estimate a latent posterior from a new image": "That is an encoder step used for inference on existing data. Generating from scratch has no input image, so the process begins by drawing z from the prior.",
  "Fit a new decoder to one latent": "Decoders are fitted during training, not at generation time. A trained VAE already has its decoder, so the first step is simply sampling z from p(z).",
  "Take the gradient of a reconstruction loss": "Gradients of the reconstruction loss belong to training. Generation needs no loss; it just draws z from the prior and passes it through the decoder."
 },
 "c-validation-overuse": {
  "Training gradients flow through every test label": "Training gradients do not use test labels at all, and the validation split is the one being reused here. The optimism comes from selecting the maximum over noisy validation scores, not from leakage through training.",
  "A larger search makes all models underfit": "More candidates do not force underfitting, and underfitting would make scores pessimistic rather than optimistic. The issue is that picking the best of many noisy estimates favors lucky ones.",
  "Validation labels become independent after tuning": "Validation labels are fixed data and do not change with tuning. What happens is the reverse, since repeated selection makes the chosen model dependent on this particular sample."
 },
 "c-variance-preserve": {
  "σ = 1 − γ": "Variances, not standard deviations, add for independent terms. The condition is γ² + σ² = 1, so σ = 1 − γ would not keep the variance at one.",
  "σ² = 1 + γ²": "This would give variance γ² + σ² = 1 + 2γ², larger than one. Preserving variance needs the two contributions to sum to one, so σ² = 1 − γ².",
  "σ² = γ² − 1 for 0 < γ < 1": "This sign is wrong: σ² must be nonnegative, and for 0 < γ < 1 this expression is negative. Keeping variance at one requires σ² = 1 − γ²."
 },
 "c-vjp": {
  "Every row of the full Hessian": "A Hessian holds second derivatives, which ordinary backpropagation does not compute. One reverse call contracts the incoming gradient with the first-derivative Jacobian.",
  "A numerical perturbation for each weight": "Numerical perturbation is finite differences, which needs extra forward passes per weight. Reverse mode computes exact derivatives analytically from the stored graph in one backward call.",
  "Every entry in the local Jacobian": "Computing the full Jacobian is exactly what reverse mode avoids, since it can be huge. One call produces the vector–Jacobian product directly without materializing every entry."
 },
 "c-world-model": {
  "A second critic that estimates the advantage": "A second critic still only estimates returns or advantages, which a critic already does. A world model learns the environment itself, which actor-critic leaves out.",
  "The discount factor that weights future rewards": "The discount factor is a fixed hyperparameter of the problem, not something a world model learns. It models the environment's dynamics and rewards.",
  "A replay buffer that stores past episodes": "A replay buffer is a data store rather than a learned model. A world model learns transitions and rewards, with neural networks, so the agent can plan in imagination."
 },
 "c-world-model-parts": {
  "The state encoder q(z | s)": "The encoder q(z | s) maps a real observation to a latent. It needs an actual state, so it cannot predict the next latent after an action.",
  "The reward model p(r | z)": "The reward model p(r | z) scores a latent state, and does not predict the next one. It is used to evaluate imagined trajectories, not to generate them.",
  "The state decoder p(ŝ | z)": "The decoder p(ŝ | z) reconstructs an observation from a latent. It does not advance the latent in time, so it cannot imagine the next state."
 },
 "c-basics-loss-purpose": {
  "It stores the training data inside the model": "The data stays outside the model. The loss only compares the model's outputs with the targets.",
  "It chooses the network architecture automatically": "The architecture is chosen by us before training. The loss only judges the predictions of the model we built.",
  "It measures how fast the computer runs the model": "Speed is a property of the hardware and code. The loss measures prediction error, not run time."
 },
 "c-basics-why-nonlinear": {
  "It makes each training step run faster": "Activations add a little computation; they are there for expressiveness, not speed.",
  "It keeps all the weights positive": "Activations act on the layer outputs, not on the weights. Weights can still take any sign.",
  "It removes the need for a loss function": "Every trained network still needs a loss to tell it what to improve, with or without activations."
 },
 "c-basics-overfitting": {
  "Underfitting": "Underfitting means the model is poor even on its training data. Here the training score is excellent.",
  "Vanishing gradients": "Vanishing gradients slow training down; they do not explain a gap between training and new data.",
  "Data augmentation": "Data augmentation is a remedy that adds varied training examples, not the name of the problem."
 },
 "c-basics-held-out": {
  "To give the model more examples to learn from": "Validation examples are deliberately not trained on; using them for training would remove their value as a check.",
  "To make each training step faster": "Splitting the data does not speed up a step. The validation set is there to measure honestly.",
  "To store the best weights found so far": "Checkpoints store weights. The validation set is data used to judge which checkpoint is best."
 },
 "c-basics-gradient-step": {
  "Moves the parameters in the direction that raises the loss": "That would be gradient ascent. Descent steps against the gradient to make the loss smaller.",
  "Adds a new layer to the network": "Gradient descent changes parameter values; the architecture stays the same.",
  "Resets the parameters to new random values": "Random restarts are a different idea. A gradient step makes a small, informed change from where we are."
 },
 "c-basics-hyperparameter": {
  "A weight in the first layer": "Weights are learned by gradient descent; they are the model's parameters.",
  "A bias in the output layer": "Biases are learned along with the weights during training.",
  "A value inside a convolution filter": "Filter values are weights, so training learns them."
 },
 "c-basics-supervised": {
  "A person watches the model while it trains": "Supervision refers to labelled targets in the data, not to someone monitoring training.",
  "The model finds structure in data without any targets": "Finding structure without targets is unsupervised learning; supervised data pairs each input with its target.",
  "The model learns from rewards after it acts": "Learning from rewards is reinforcement learning."
 },
 "c-basics-backprop-output": {
  "The model's prediction for a new input": "Predictions come from the forward pass. Backpropagation runs afterwards to get gradients.",
  "The best learning rate for the next step": "The learning rate is a hyperparameter we set; backpropagation only supplies the gradient.",
  "How many layers the network should have": "Backpropagation works on a fixed network; it does not design the architecture."
 },
 "c-basics-chain-rule": {
  "The quotient rule": "The quotient rule differentiates a ratio; it does not link the derivatives of nested functions.",
  "Integration by parts": "Backpropagation differentiates; integration plays no role.",
  "L'Hôpital's rule": "L'Hôpital's rule evaluates limits of ratios; it has nothing to do with composed layers."
 },
 "c-basics-why-gradient": {
  "They make the forward pass produce outputs": "The forward pass needs only inputs and parameters; gradients are used for updating.",
  "They count how many examples are misclassified": "That count is an accuracy measure. A gradient is a direction of change of the loss.",
  "They decide how many units each layer gets": "Layer sizes are fixed design choices, not outputs of differentiation."
 },
 "c-basics-filter-pattern": {
  "One fixed pixel location only": "The filter slides, so it checks every location, not one.",
  "The brightness of the whole image at once": "A filter sees only a small patch at a time; it is local by design.",
  "The image's class label": "Labels come at the end of the network; a filter responds to patterns such as edges."
 },
 "c-basics-weight-sharing": {
  "It ignores the colour channels": "Filters usually span all input channels; the saving comes from reuse across positions.",
  "It processes only every second image": "Every image is processed; the number of weights does not depend on the data seen.",
  "It stores its weights at lower precision": "Precision changes memory per weight, not the number of weights."
 },
 "c-basics-max-pool": {
  "Replaces every value with the average of the whole map": "Max pooling works on small regions and keeps the maximum, not a global average.",
  "Doubles its resolution by repeating values": "Pooling reduces resolution; repeating values is upsampling.",
  "Sorts its values from largest to smallest": "Pooling keeps one value per region in place; it does not reorder the map."
 },
 "c-basics-context": {
  "Each word always means the same thing on its own": "Words like 'bank' change meaning with the words around them.",
  "Earlier words make training slower": "Using context does cost computation, but the model needs it to get the meaning right.",
  "All texts have the same fixed length": "Texts vary in length, and sequence models are built to handle that."
 },
 "c-basics-attention-gather": {
  "Look only at the token directly before it": "That would see only one step back. Self-attention can look at all positions at once.",
  "Ignore all the other tokens": "Attention exists to mix information from the other tokens into each one.",
  "Change the order of the tokens": "Attention mixes information; it does not reorder the sequence."
 },
 "c-basics-word-order": {
  "A larger vocabulary": "More words do not say where each word is.",
  "A second softmax": "Another softmax changes the weighting, not knowledge of positions.",
  "More attention heads": "Extra heads are still order-blind without position information."
 },
 "c-basics-generative": {
  "Only to give each input a class label": "That is a classifier, a discriminative model.",
  "To compress files with no loss at all": "Generative models capture the data's distribution; exact compression is a different goal.",
  "To replay the training examples exactly": "Copying training data is memorization. A good generative model produces new samples."
 },
 "c-basics-embedding": {
  "A random ID number given to each item": "An ID carries no meaning. An embedding's position encodes similarity.",
  "A full-resolution copy of the item": "Embeddings are compact summaries, not copies.",
  "The final class probability of the item": "Probabilities are outputs for a task; an embedding is a representation that many tasks can use."
 },
 "c-basics-bottleneck": {
  "To make the output bigger than the input": "The output has the same size as the input; it is a reconstruction.",
  "So it can be trained without any loss": "It is trained with a reconstruction loss that compares output and input.",
  "To turn it into a classifier": "No labels are used; the goal is a compact representation of the input."
 },
 "c-basics-message-passing": {
  "Nodes with few neighbours are deleted": "The graph structure is kept; only the node representations change.",
  "All edges are redrawn at random": "Message passing follows the existing edges.",
  "Every node copies the best-connected node": "Each node combines its own neighbours' messages; there is no single node copied by all."
 },
 "c-basics-graph-task": {
  "A node-level task": "A node-level task gives an answer for each atom, not one for the molecule.",
  "An edge-level task": "An edge-level task asks about bonds between pairs of atoms.",
  "Not a graph task at all": "A molecule is naturally a graph of atoms and bonds."
 },
 "c-basics-receptive-hops": {
  "Only its own features": "That is the situation with zero layers; each layer adds neighbours' information.",
  "Only nodes with the same label": "Messages follow edges, regardless of labels.",
  "Nodes chosen at random": "Information spreads along the edges, one hop per layer."
 },
 "c-basics-maximise-return": {
  "Only the reward of its next action": "Greedy short-term reward can lose out on larger rewards later.",
  "The number of actions it takes": "More actions are not a goal in themselves.",
  "Its accuracy on a labelled dataset": "RL has no labelled dataset; it learns from rewards."
 },
 "c-basics-explore": {
  "Random actions always earn more reward": "Random actions usually earn less reward. The agent takes them to learn what they lead to.",
  "To end the episode sooner": "Exploration is for learning which actions pay off; episode length plays no part.",
  "Because it has stopped learning": "Exploring is part of learning; a frozen agent would not need it."
 },
 "c-basics-reward-feedback": {
  "The agent is told the correct action in every state": "That would be supervised learning; RL only sees rewards.",
  "The agent gets no feedback at all": "It does get feedback, as rewards, often delayed.",
  "The agent learns only from a validation set": "Validation sets belong to supervised evaluation, not to how an agent learns."
 },
 "c-basics-forward-noise": {
  "Sharpens the image step by step": "Sharpening is not part of diffusion; the forward process destroys detail.",
  "Removes noise step by step": "Removing noise is the learned reverse process.",
  "Compresses it into a class label": "Diffusion keeps image-sized states throughout."
 },
 "c-basics-denoise": {
  "Add more noise at each step": "Adding noise is the fixed forward process; it needs no network.",
  "Classify the noisy image": "The network predicts noise or a cleaner image, not a label.",
  "Copy training images exactly": "Copying would be memorization; denoising from fresh noise yields new images."
 },
 "c-basics-start-noise": {
  "From a training image": "Starting from a training image would mostly reproduce it.",
  "From a blank black image": "A fixed start would give the same result each time; random noise gives variety.",
  "From the class label alone": "A label can guide the process, but the starting state is still noise."
 }
};
