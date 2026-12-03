import { NAMESPACE, PACKAGE_NAME, SITE_URL, registryItemUrl } from "../../lib/site-config";

export default function InstallPage() {
  return (
    <>
      <h1>Install shadcn-echarts</h1>
      <p className="lead">
        Choose the workflow that fits your project. All methods below are supported.
      </p>

      <h2>1) shadcn GitHub registry (copy-and-own)</h2>
      <p>Install standalone source directly from GitHub with zero package dependency:</p>
      <pre>
        <code>{`npx shadcn@latest add devs-tool/shadcn-echarts/bar-chart`}</code>
      </pre>

      <h2>2) npm package (tree-shakeable library)</h2>
      <pre>
        <code>{`pnpm add ${PACKAGE_NAME} echarts react`}</code>
      </pre>
      <pre>
        <code>{`import { BarChart } from "${PACKAGE_NAME}"`}</code>
      </pre>

      <h2>3) Hosted registry URL / namespace (optional)</h2>
      <p>Install from a hosted registry URL or configure a namespace in <code>components.json</code>:</p>
      <pre>
        <code>{`npx shadcn@latest add ${registryItemUrl("line-chart")}`}</code>
      </pre>
      <pre>
        <code>{`{
  "$schema": "https://ui.shadcn.com/schema.json",
  "registries": {
    "${NAMESPACE}": "${SITE_URL}/r/{name}.json"
  }
}`}</code>
      </pre>
      <pre>
        <code>{`npx shadcn@latest add ${NAMESPACE}/bar-chart`}</code>
      </pre>

      <h2>3D/WebGL setup (optional)</h2>
      <p>
        2D charts work out of the box. For 3D/WebGL charts, install and load
        <code>echarts-gl</code> once in your client entry.
      </p>
      <pre>
        <code>{`pnpm add echarts-gl`}</code>
      </pre>
      <pre>
        <code>{`'use client'
import 'echarts-gl'`}</code>
      </pre>

      <h2>Reference implementation</h2>
      <p>
        See a full Next.js dashboard example using this library:
      </p>
      <pre>
        <code>{`https://shadcn-echarts-demo.devstool.dev/dashboard`}</code>
      </pre>
      <p>
        Source code:{" "}
        <a
          href="https://github.com/devs-tool/shadcn-echarts-demo"
          target="_blank"
          rel="noreferrer"
        >
          github.com/devs-tool/shadcn-echarts-demo
        </a>
      </p>

      <div className="panel">
        <strong>Smoke-test checklist</strong>
        <ul>
          <li>Create a fresh app, run one method, and render `BarChart` once.</li>
          <li>Verify `echarts` and `react` peer dependencies are installed.</li>
          <li>Toggle light and dark mode to confirm theme auto-sync.</li>
        </ul>
      </div>
    </>
  );
}
