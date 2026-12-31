"""Independent visibility check from the grille stair towards the notices.

121318 at 800x450. For each frame: right edge of landing parapet, top
and foot, purple notice centre, second notice centre and glazed door
centre at the horizontal waist rail. Source-camera fits only.
"""
from pathlib import Path
import runpy
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

pier = runpy.run_path(str(Path(__file__).with_name('west-pier-fit.py')))
references = {
    179: [(435,54), (433,148), (464,69), (497,75), (530,96)],
    180: [(407,57), (406,154), (435,72), (468,78), (506,99)],
    181: [(361,68), (362,167), (390,82), (424,88), (462,116)],
}


def fit_edges(f):
    initial = [1.65, 1.5, .50, .90] + [.7,1.6,-2,0,-.3,0]*3
    fit = least_squares(pier['residual'], initial, args=(f,))
    if not fit.success:
        raise RuntimeError(fit.message)
    # All distances relative to the switch-wall corner. Only change the
    # lateral positions of the parapet and of the far wall group.
    def project(delta):
        a, b = delta
        world = np.array([[.46+a,1.24,4.81],[.46+a,0,4.81],
                          [-.11+b,1.811-4*3.7/22,9.426],
                          [.571+b,1.757-4*3.7/22,9.419],
                          [1.51+b,1.05-4*3.7/22,9.368]])
        out = []
        for pose, fr in zip(fit.x[4:].reshape(-1,6),pier['OBSERVATIONS']):
            rotation = Rotation.from_euler('yxz',pose[3:]).as_matrix()
            cam = (world-pose[:3]) @ rotation.T
            out.append(cam[:,:2]/cam[:,2:] * [f,-f] + [400,225] - references[fr])
        return np.array(out)
    def horizontal(values):
        return project(values)[:,:,0].flatten()
    shifted = least_squares(horizontal, [0,0])
    if not shifted.success:
        raise RuntimeError(shifted.message)
    def rms(x):
        return np.sqrt(np.mean(x*x))
    return [*shifted.x,rms(horizontal([0,0])),rms(horizontal([-.20,.40])),rms(shifted.fun),rms(project(shifted.x)[:,:,1])]


if __name__ == '__main__':
    print('source_px parapet_east_m wall_group_east_m original_x_px v374_x_px fitted_x_px residual_y_px')
    for focal in (425,500,575,650):
        print(focal,*np.round(fit_edges(focal),3))
