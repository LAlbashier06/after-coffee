export function enableIngredientMotion() {
  document.querySelectorAll<SVGSVGElement>('[data-composition-trigger] > svg, [data-pastry-motion] > svg').forEach(svg => {
    // Expand shared drawings so individual ingredients can receive pointer hits outside SVG use shadow trees.
    const expand = (root: Element) => {
      root.querySelectorAll<SVGUseElement>('use').forEach(use => {
        const source = svg.querySelector(use.getAttribute('href') || ':not(*)');
        if (!source || !source.querySelector('[data-art-part]') && !source.hasAttribute('data-art-part')) return;
        const copy = source.cloneNode(true) as SVGElement;
        [copy, ...copy.querySelectorAll('*')].forEach(node => {
          node.removeAttribute('id');
          node.removeAttribute('data-art-detail');
          node.removeAttribute('data-viet-detail');
        });
        const group = document.createElementNS(svg.namespaceURI, 'g');
        for (const attribute of use.attributes) {
          if (attribute.name !== 'href') group.setAttribute(attribute.name, attribute.value);
        }
        group.append(copy);
        use.after(group);
        use.style.display = 'none';
        expand(copy);
      });
    };
    Array.from(svg.children).filter(child => child.tagName !== 'defs').forEach(expand);
    svg.querySelectorAll<SVGElement>('[data-art-part]').forEach(part => {
      // Keep an ingredient's surface, volume, and toppings together when grouped.
      if (part.closest('defs') || part.parentElement?.closest('[data-art-ingredient]')) return;
      // A separate wrapper preserves existing hand-drawn rotations and translations.
      const group = document.createElementNS(svg.namespaceURI, 'g');
      group.setAttribute('data-art-ingredient', part.dataset.artPart!);
      part.removeAttribute('data-art-part');
      // Keep the original painted hit area fixed while the visible copy moves.
      const hitArea = part.cloneNode(true) as SVGElement;
      hitArea.classList.add('ingredient-hit');
      hitArea.removeAttribute('id');
      hitArea.removeAttribute('data-art-detail');
      hitArea.removeAttribute('data-viet-detail');
      const visual = document.createElementNS(svg.namespaceURI, 'g');
      visual.classList.add('ingredient-visual');
      part.before(group);
      visual.append(part);
      group.append(visual, hitArea);
    });
    svg.classList.add('ingredient-canvas');
  });
}
