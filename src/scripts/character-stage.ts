class CharacterStage extends HTMLElement {
  private dispose: (() => void) | undefined;
  private load?: AbortController;

  connectedCallback() {
    this.load = new AbortController();
    const { signal } = this.load;
    import("./character")
      .then(({ mountCharacter }) => {
        if (!signal.aborted) this.dispose = mountCharacter(this);
      })
      .catch((error: unknown) => {
        console.error("Character failed to load", error);
      });
  }

  disconnectedCallback() {
    this.load?.abort();
    this.dispose?.();
    this.dispose = undefined;
  }
}
customElements.define("character-stage", CharacterStage);
