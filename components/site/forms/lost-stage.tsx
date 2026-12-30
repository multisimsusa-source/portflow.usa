import { AmbientVideo } from "@/components/site/motion/ambient-video"
import { Container } from "@/components/site/layout"

/**
 * The stage for a page that isn't there: the sea of area codes, and one key struck out of it.
 * A missing page shows the 404 key (404 is a Georgia area code); a failure shows a key with its
 * light out. The key is decoration; the words carry the meaning.
 */
export function LostStage({ kind, children }: { kind: "missing" | "failed"; children: React.ReactNode }) {
  return (
    <div className="info-lost -mt-19 pt-19">
      <AmbientVideo name="area-code-sea" className="info-lost-sea" isPriority />
      <Container className="info-lost-body">
        {children}
        <div aria-hidden className="info-key-stage">
          <div className="info-key" data-out={kind === "failed" || undefined}>
            {kind === "missing" ? (
              <>
                <span className="info-key-figure figure">404</span>
                <span className="info-key-state">GA</span>
              </>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/brand/portflow-mark.svg" alt="" width={86} height={75} />
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
