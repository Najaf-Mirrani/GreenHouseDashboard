import { createElement, memo, type ReactElement } from 'react';

/** One SVG element: [tag, attributes] or [tag, attributes, children]. `c` is the class list. */
export type SceneNode = [tag: string, attrs: Record<string, string>, children?: SceneNode[]];

/** Isometric scene geometry, generated from the design by scripts/extract-twin.mjs. */
export interface SceneData {
  viewBox: string;
  nodes: SceneNode[];
}

/** Values for the `{{name}}` placeholders in a scene: extra classes or computed geometry. */
export type SceneBindings = Record<string, string | undefined>;

const PLACEHOLDER = /\{\{([^}]+)\}\}/g;

const isBound = (node: SceneNode): boolean =>
  Object.values(node[1]).some((v) => v.includes('{{')) || (node[2]?.some(isBound) ?? false);

/** Static subtrees are turned into React elements once and reused, so a hover only re-renders the handful of bound elements. */
const staticCache = new WeakMap<SceneNode, ReactElement>();
const boundCache = new WeakMap<SceneNode, boolean>();

function bound(node: SceneNode): boolean {
  let b = boundCache.get(node);
  if (b === undefined) {
    b = isBound(node);
    boundCache.set(node, b);
  }
  return b;
}

function resolve(value: string, bindings: SceneBindings): string {
  if (!value.includes('{{')) return value;
  return value
    .replace(PLACEHOLDER, (_, key: string) => bindings[key] ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderNode(node: SceneNode, key: number, bindings: SceneBindings): ReactElement {
  if (!bound(node)) {
    let el = staticCache.get(node);
    if (!el) {
      el = build(node, key, bindings);
      staticCache.set(node, el);
    }
    return el;
  }
  return build(node, key, bindings);
}

function build([tag, attrs, children]: SceneNode, key: number, bindings: SceneBindings): ReactElement {
  const props: Record<string, string | number> = { key };
  for (const [name, value] of Object.entries(attrs)) {
    const v = resolve(value, bindings);
    if (name === 'c') {
      if (v) props.className = v;
    } else {
      props[name] = v;
    }
  }
  return createElement(tag, props, children?.map((child, i) => renderNode(child, i, bindings)));
}

interface SceneSvgProps {
  scene: SceneData;
  bindings?: SceneBindings;
  className?: string;
}

/**
 * Draws a digital-twin scene. Decorative by default (`aria-hidden`): every twin pairs the drawing
 * with real buttons, labels and a text alternative.
 */
export const SceneSvg = memo(function SceneSvg({ scene, bindings = {}, className }: SceneSvgProps) {
  return (
    <svg viewBox={scene.viewBox} className={className} aria-hidden="true" focusable="false">
      {scene.nodes.map((node, i) => renderNode(node, i, bindings))}
    </svg>
  );
});
