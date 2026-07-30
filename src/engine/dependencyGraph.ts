/**
 * ಡಿಪೆಂಡೆನ್ಸಿ ಗ್ರಾಫ್ (dependency graph).
 * ಯಾವ ಕೋಶ ಯಾವ ಕೋಶಗಳ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿದೆ ಎಂಬುದನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡುತ್ತದೆ,
 * ವೃತ್ತಾಕಾರ ಉಲ್ಲೇಖಗಳನ್ನು (circular references) ಪತ್ತೆಹಚ್ಚುತ್ತದೆ,
 * ಮತ್ತು ಮರು-ಲೆಕ್ಕಾಚಾರದ ಸರಿಯಾದ ಕ್ರಮವನ್ನು (topological order) ನೀಡುತ್ತದೆ.
 */

export class DependencyGraph {
  /** cell -> ಆ ಕೋಶ ಅವಲಂಬಿಸಿರುವ ಕೋಶಗಳ ಸೆಟ್ */
  private dependsOn = new Map<string, Set<string>>();
  /** cell -> ಆ ಕೋಶವನ್ನು ಅವಲಂಬಿಸಿರುವ ಕೋಶಗಳ ಸೆಟ್ */
  private dependents = new Map<string, Set<string>>();

  setDependencies(cell: string, newDeps: string[]): void {
    const previous = this.dependsOn.get(cell);
    if (previous) {
      previous.forEach((dep) => this.dependents.get(dep)?.delete(cell));
    }
    this.dependsOn.set(cell, new Set(newDeps));
    newDeps.forEach((dep) => {
      if (!this.dependents.has(dep)) this.dependents.set(dep, new Set());
      this.dependents.get(dep)!.add(cell);
    });
  }

  clearDependencies(cell: string): void {
    this.setDependencies(cell, []);
  }

  getDirectDependents(cell: string): string[] {
    return Array.from(this.dependents.get(cell) ?? []);
  }

  getDirectDependencies(cell: string): string[] {
    return Array.from(this.dependsOn.get(cell) ?? []);
  }

  /** `cell` ಗೆ `newDeps` ಸೇರಿಸಿದರೆ ವೃತ್ತಾಕಾರ ಉಲ್ಲೇಖ ಉಂಟಾಗುತ್ತದೆಯೇ ಎಂದು ಪರೀಕ್ಷಿಸುತ್ತದೆ */
  wouldCreateCycle(cell: string, newDeps: string[]): boolean {
    const visited = new Set<string>();
    const stack = [...newDeps];

    while (stack.length > 0) {
      const current = stack.pop()!;
      if (current === cell) return true;
      if (visited.has(current)) continue;
      visited.add(current);
      const deps = this.dependsOn.get(current);
      if (deps) deps.forEach((dep) => stack.push(dep));
    }

    return false;
  }

  /**
   * `startCell` ಬದಲಾದಾಗ ಮರು-ಲೆಕ್ಕಾಚಾರ ಮಾಡಬೇಕಾದ ಎಲ್ಲಾ ಕೋಶಗಳನ್ನು,
   * ಸರಿಯಾದ (topological) ಕ್ರಮದಲ್ಲಿ, `startCell` ಸೇರಿಸಿಕೊಂಡು ಹಿಂದಿರುಗಿಸುತ್ತದೆ.
   */
  getRecalculationOrder(startCell: string): string[] {
    // Step 1: startCell ನಿಂದ ತಲುಪಬಹುದಾದ ಎಲ್ಲಾ dependents (transitive closure) ಸಂಗ್ರಹಿಸಿ
    const affected = new Set<string>([startCell]);
    const queue: string[] = [startCell];
    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const dependent of this.getDirectDependents(current)) {
        if (!affected.has(dependent)) {
          affected.add(dependent);
          queue.push(dependent);
        }
      }
    }

    // Step 2: Kahn's algorithm ಬಳಸಿ affected ಸೆಟ್ ಒಳಗೆ ಟೊಪೊಲಾಜಿಕಲ್ ಸಾರ್ಟ್ ಮಾಡಿ
    const inDegree = new Map<string, number>();
    affected.forEach((cell) => {
      const depsInSubgraph = this.getDirectDependencies(cell).filter((d) =>
        affected.has(d),
      );
      inDegree.set(cell, depsInSubgraph.length);
    });

    const order: string[] = [];
    const ready: string[] = Array.from(affected).filter(
      (cell) => inDegree.get(cell) === 0,
    );

    while (ready.length > 0) {
      const cell = ready.shift()!;
      order.push(cell);
      for (const dependent of this.getDirectDependents(cell)) {
        if (!affected.has(dependent)) continue;
        const remaining = (inDegree.get(dependent) ?? 0) - 1;
        inDegree.set(dependent, remaining);
        if (remaining === 0) ready.push(dependent);
      }
    }

    return order;
  }
}
