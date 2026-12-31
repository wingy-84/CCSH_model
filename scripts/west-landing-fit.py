"""Compare 2F layout hypotheses with identical source focal length trials.

All 40 observed points are from west-cabinet-fit. Fit one pose per frame.
No camera or geometry parameters are written to the viewer.
"""
from pathlib import Path
import runpy
import numpy as np
from scipy.optimize import least_squares

survey = runpy.run_path(str(Path(__file__).with_name('west-cabinet-fit.py')))
residual = survey['residual']
observed = survey['OBSERVATIONS']


def errors(p, focal):
    north, west, height, width = p[:4]
    # share the same column and cabinet geometry across all frames
    return residual(np.r_[north, west, p[4:]], focal, height, width)


def rms(err):
    pixels = err.reshape(-1, 19)[:, :16]
    return np.sqrt(np.mean(pixels**2))


if __name__ == '__main__':
    poses = [1.3, 1.6, -5, 0, -.25, 0] * len(observed)
    variants = {
        '370': [1.2375, 2.91, 1.89, 2.255],
        '371': [1.6425, 2.63, 1.98, 2.645],
    }
    print('source_px north_m west_m height_m width_m rms_free rms370 rms371')
    for f in (425, 500, 575, 650):
        def objective(p):
            # weak priors on height and width in metres
            return np.r_[errors(p, f), (p[2]-1.89)*20, (p[3]-2.52)*15]

        fit = least_squares(objective, [1.4, 2, 1.9, 2.4]+poses)
        if not fit.success:
            raise RuntimeError(fit.message)
        scores = [rms(fit.fun[:-2])]
        for dims in variants.values():
            model = least_squares(lambda q: errors(np.r_[dims, q], f), poses)
            if not model.success:
                raise RuntimeError(model.message)
            scores.append(rms(model.fun))
        print(f, *fit.x[:4].round(3), *np.round(scores, 2))
