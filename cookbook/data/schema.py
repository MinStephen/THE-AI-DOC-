"""Tiny helpers so the recipe files read like a book manuscript."""


def V(s, *add, fill=None, inn=(), heat=0, act=None, t=None, temp=None, lid=False):
    """Visual spec for one step panel.
    s     scene: pot pan bowl board blender tray oven grill plate jar mortar sieve steam skewer glass toast
    add   ingredient icons shown dropping in (with an arrow)
    fill  colour of what is in the vessel
    inn   icons shown inside the vessel
    heat  0-3 flames under the vessel
    act   action overlay (stir whisk mash chop blend pour boil simmer fry bake grill cover rest soak rinse
          peel knead roll shape flip sprinkle shake strain pound steam wrap chill serve grate squeeze toast
          spread stuff shred slice fold sift)
    t     time badge, temp  temperature badge"""
    return dict(s=s, add=list(add), fill=fill, inn=list(inn), heat=heat, act=act, t=t, temp=temp, lid=lid)


def R(**kw):
    kw.setdefault('local', None)
    kw.setdefault('opt', [])
    return kw
