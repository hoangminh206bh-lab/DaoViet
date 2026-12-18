#!/usr/bin/python3
"""Derive the Vung Tau browser grid from a Copernicus GLO-30 Public GeoTIFF."""
from pathlib import Path
from osgeo import gdal
import hashlib, json, numpy as np, datetime, math

p=Path(__file__).resolve().parent
raster=p/'source-cog.tif'
ds=gdal.Open(str(raster))
assert ds is not None and ds.RasterXSize==ds.RasterYSize==3600
assert ds.GetSpatialRef().GetAuthorityCode(None) == '4326'
assert ds.GetMetadata('IMAGE_STRUCTURE').get('LAYOUT')=='COG'
assert ds.GetMetadataItem('AREA_OR_POINT')=='Point'
gt=ds.GetGeoTransform()
assert abs(gt[1]-1/3600)<1e-12 and abs(gt[5]+1/3600)<1e-12

bounds={'west':107.065,'south':10.310,'east':107.105,'north':10.370}
step=3
def find_col(lon):
    return round((lon-gt[0])/gt[1]-.5)
def find_row(lat):
    return round((lat-gt[3])/gt[5]-.5)
def lon_at(c):
    return gt[0]+(c+.5)*gt[1]
def lat_at(r):
    return gt[3]+(r+.5)*gt[5]
c0,c1=find_col(bounds['west']),find_col(bounds['east'])
r0,r1=find_row(bounds['north']),find_row(bounds['south'])
for k,v in [('west',lon_at(c0)),('east',lon_at(c1)),('north',lat_at(r0)),('south',lat_at(r1))]:
    assert abs(bounds[k]-v)<1e-10, (k,bounds[k],v)
assert (c1-c0)%step==(r1-r0)%step==0
band=ds.GetRasterBand(1)
window=band.ReadAsArray(c0,r0,c1-c0+1,r1-r0+1)
raw=window[::step,::step]
assert np.isfinite(raw).all()
if band.GetNoDataValue() is not None:
    assert not np.any(raw==band.GetNoDataValue())
rounded=np.rint(raw).astype(np.int16)
rows,cols=raw.shape
assert (cols,rows)==(49,73)
assert rounded[0,0]==round(float(band.ReadAsArray(c0,r0,1,1)[0,0]))
assert rounded[-1,-1]==round(float(band.ReadAsArray(c1,r1,1,1)[0,0]))
sites=[
    {
        'id':'hai-dang-vung-tau','name':'Hải đăng Vũng Tàu','lat':10.3341077,'lon':107.0776554,
        'photo':'images/vung-tau/hai-dang-2012.webp',
        'alt':'Tháp trắng Hải đăng Vũng Tàu nhìn từ chân tháp; ảnh tư liệu năm 2012.',
        'credit':'BrightRaven / Wikimedia Commons',
        'source':'https://commons.wikimedia.org/wiki/File:Vung_Tau_lighthouse.JPG',
        'license':'CC BY 3.0','licenseUrl':'https://creativecommons.org/licenses/by/3.0/',
        'detail':'dia-danh/vung-tau/hai-dang-vung-tau.html',
        'referenceSource':'https://www.openstreetmap.org/way/229301316',
        'referenceNote':'Pin tham khảo thân tháp; không phải lối vào, bãi gửi xe hay chỉ đường.'
    },{
        'id':'mui-nghinh-phong','name':'Mũi Nghinh Phong','lat':10.3204661,'lon':107.0837210,
        'photo':'images/vung-tau/mui-nghinh-phong-2026.webp',
        'alt':'Đường bờ đá và bãi cát dưới chân Mũi Nghinh Phong nhìn từ trên cao.',
        'credit':'Chuhai07 / Wikimedia Commons',
        'source':'https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong_05022026.jpg',
        'license':'CC0 1.0','licenseUrl':'https://creativecommons.org/publicdomain/zero/1.0/',
        'detail':'dia-danh/vung-tau/mui-nghinh-phong.html',
        'referenceSource':'https://www.openstreetmap.org/node/11133773905',
        'referenceNote':'Pin địa vật mũi đá; không phải Cổng Trời, lối đi hay điểm vào an toàn.'
    }
]
for site in sites:
    assert bounds['west'] < site['lon'] < bounds['east'] and bounds['south'] < site['lat'] < bounds['north']
    x,y=find_col(site['lon']),find_row(site['lat'])
    near=float(band.ReadAsArray(x,y,1,1)[0,0])
    site['nativeReferenceElevationM']=round(near,2)
    nearest=rounded[round((y-r0)/step),round((x-c0)/step)]
    print(f"{site['id']} native nearest={near:.3f} m, mesh nearest={nearest} m")
lic='https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf'
tile='Copernicus_DSM_COG_10_N10_00_E107_00_DEM'
data={
    'cols':cols,'rows':rows,'bounds':bounds,'elevationUnit':'m',
    'elevations':rounded.flatten(order='C').tolist(),'sites':sites,
    'source':{
        'name':'Copernicus DEM GLO-30 Public (2021 release)',
        'type':'Digital Surface Model (DSM)',
        'url':'https://registry.opendata.aws/copernicus-dem/',
        'license':lic,'licenseUrl':lic,
        'notice':'produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved',
        'disclaimer':'The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30',
        'tile':tile,'tileUrl':f'https://copernicus-dem-30m.s3.amazonaws.com/{tile}/{tile}.tif',
        'tileSha256':hashlib.sha256(raster.read_bytes()).hexdigest(),
        'accessedOn':datetime.datetime.now(datetime.timezone.utc).date().isoformat(),
        'crs':'EPSG:4326','verticalDatum':'EGM2008',
        'nativePixelSizeArcSeconds':1,'sampleStepArcSeconds':3,
        'sampleWindow':{'startCol':c0,'startRow':r0,'endCol':c1,'endRow':r1},
        'sampleOrder':'row-major: latitude north to south; longitude west to east',
        'boundsConvention':'inclusive sample centers (corner vertices, not pixel edges)',
        'method':'Direct every-third source point in each axis; round once to nearest metre; no interpolated, patched, coastline-masked or zero-filled values.',
        'rasterStats':{'nativeMinM':float(raw.min()),'nativeMaxM':float(raw.max()),'roundedMinM':int(rounded.min()),'roundedMaxM':int(rounded.max()),'sourceZeroCount':int((raw==0).sum()),'roundedZeroCount':int((rounded==0).sum()),'missingCount':0},
        'landmarkLocationNote':'Approximate reference markers, not access, route guidance, or survey elevations.',
    }
}
(p/'terrain.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
print(data['source']['rasterStats'], data['source']['sampleWindow'])
